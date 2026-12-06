-- Restrict provider updates without removing their ability to respond.
CREATE OR REPLACE FUNCTION public.guard_provider_complaint_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  -- Preserve trusted internal triggers (such as complaint vote counts).
  IF current_user IN ('postgres', 'service_role') THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Complaint update not permitted' USING ERRCODE = '42501';
  END IF;

  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN NEW;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.hosting_companies
    WHERE id = OLD.company_id AND claimed_by = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Complaint update not permitted' USING ERRCODE = '42501';
  END IF;

  -- Fail closed: newly added columns are protected by default as well.
  IF (to_jsonb(NEW) - ARRAY['provider_response', 'provider_responded_at',
                           'provider_responded_by', 'updated_at'])
     IS DISTINCT FROM
     (to_jsonb(OLD) - ARRAY['provider_response', 'provider_responded_at',
                           'provider_responded_by', 'updated_at']) THEN
    RAISE EXCEPTION 'Only the provider response can be changed'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.provider_response IS DISTINCT FROM OLD.provider_response THEN
    NEW.provider_responded_at := now();
    NEW.provider_responded_by := auth.uid();
  ELSE
    NEW.provider_responded_at := OLD.provider_responded_at;
    NEW.provider_responded_by := OLD.provider_responded_by;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_provider_complaint_update()
  FROM PUBLIC, anon, authenticated;

CREATE TRIGGER guard_provider_complaint_update
BEFORE UPDATE ON public.public_complaints
FOR EACH ROW EXECUTE FUNCTION public.guard_provider_complaint_update();

ALTER POLICY "Providers can respond to their complaints"
ON public.public_complaints TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.hosting_companies hc
  WHERE hc.id = public_complaints.company_id AND hc.claimed_by = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.hosting_companies hc
  WHERE hc.id = public_complaints.company_id AND hc.claimed_by = auth.uid()
));

-- Regression tests: real authenticated roles, RLS and trigger execution.
-- The nested exception block rolls back every fixture, including auth users.
DO $$
DECLARE
  provider_id uuid := gen_random_uuid();
  stranger_id uuid := gen_random_uuid();
  admin_id uuid := gen_random_uuid();
  company_id uuid := gen_random_uuid();
  other_company_id uuid := gen_random_uuid();
  complaint_id uuid := gen_random_uuid();
  changed integer;
  assignment text;
  test_status text;
BEGIN
  BEGIN
    INSERT INTO auth.users (id, email) VALUES
      (provider_id, provider_id::text || '@security-test.invalid'),
      (stranger_id, stranger_id::text || '@security-test.invalid'),
      (admin_id, admin_id::text || '@security-test.invalid');
    INSERT INTO public.user_roles (user_id, role) VALUES
      (provider_id, 'hosting_provider'), (admin_id, 'admin');
    INSERT INTO public.hosting_companies (id, slug, name, claimed_by, is_verified) VALUES
      (company_id, 'security-test-' || company_id::text, 'Security test', provider_id, true),
      (other_company_id, 'security-test-' || other_company_id::text, 'Security test', stranger_id, true);
    INSERT INTO public.public_complaints
      (id, company_id, reporter_email, title, description, status, email_verified)
    VALUES (complaint_id, company_id, 'test@security-test.invalid',
            'Test complaint', 'Test description', 'verified', true);

    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', provider_id, 'role', 'authenticated')::text, true);
    PERFORM set_config('role', 'authenticated', true);

    -- Owner can respond; cannot forge response authorship or backdate it.
    UPDATE public.public_complaints SET provider_response = 'Test response',
      provider_responded_by = stranger_id, provider_responded_at = '2000-01-01'
      WHERE id = complaint_id;
    GET DIAGNOSTICS changed = ROW_COUNT;
    IF changed <> 1 OR NOT EXISTS (
      SELECT 1 FROM public.public_complaints WHERE id = complaint_id
        AND status = 'verified' AND provider_response = 'Test response'
        AND provider_responded_by = provider_id AND provider_responded_at = now()
    ) THEN RAISE EXCEPTION 'Owner response regression'; END IF;

    -- Each status which would hide a public complaint is rejected.
    FOREACH test_status IN ARRAY ARRAY['rejected', 'flagged', 'pending_verification'] LOOP
      BEGIN
        UPDATE public.public_complaints SET status = test_status::public.complaint_status
          WHERE id = complaint_id;
        RAISE EXCEPTION 'Provider changed protected status: %', test_status;
      EXCEPTION WHEN insufficient_privilege THEN NULL;
      END;
    END LOOP;

    -- Other protected columns, including ownership, cannot be overwritten.
    FOREACH assignment IN ARRAY ARRAY[
      'title = ''Changed title''',
      'description = ''Changed description''',
      'severity = 5',
      'category = ''billing''',
      'email_verified = false',
      'votes_count = 99',
      'admin_notes = ''Changed notes''',
      'reporter_email = ''changed@security-test.invalid''',
      'verified_at = now()',
      'company_id = ' || quote_literal(other_company_id) || '::uuid'
    ] LOOP
      BEGIN
        EXECUTE 'UPDATE public.public_complaints SET ' || assignment || ' WHERE id = $1'
          USING complaint_id;
        RAISE EXCEPTION 'Provider changed protected column: %', assignment;
      EXCEPTION WHEN insufficient_privilege THEN NULL;
      END;
    END LOOP;

    -- Another account cannot respond to this company's complaint.
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', stranger_id, 'role', 'authenticated')::text, true);
    UPDATE public.public_complaints SET provider_response = 'Unauthorized response'
      WHERE id = complaint_id;
    GET DIAGNOSTICS changed = ROW_COUNT;
    IF changed <> 0 THEN RAISE EXCEPTION 'Non-owner response regression'; END IF;

    -- Moderation remains available to a server-validated administrator.
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', admin_id, 'role', 'authenticated')::text, true);
    UPDATE public.public_complaints SET status = 'resolved' WHERE id = complaint_id;
    GET DIAGNOSTICS changed = ROW_COUNT;
    IF changed <> 1 THEN RAISE EXCEPTION 'Admin moderation regression'; END IF;

    -- Internal writers remain able to update protected fields.
    PERFORM set_config('role', 'service_role', true);
    UPDATE public.public_complaints SET status = 'verified' WHERE id = complaint_id;
    GET DIAGNOSTICS changed = ROW_COUNT;
    IF changed <> 1 THEN RAISE EXCEPTION 'Internal writer regression'; END IF;

    -- An anonymous vote still executes the trusted vote-count trigger.
    PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
    PERFORM set_config('role', 'anon', true);
    INSERT INTO public.complaint_votes (complaint_id, ip_hash)
      VALUES (complaint_id, 'security-test-' || complaint_id::text);
    IF NOT EXISTS (SELECT 1 FROM public.public_complaints
      WHERE id = complaint_id AND votes_count = 1) THEN
      RAISE EXCEPTION 'Vote count regression';
    END IF;

    -- Deliberate rollback of the complete fixture subtransaction.
    RAISE EXCEPTION USING ERRCODE = 'ZX001', MESSAGE = 'All complaint security tests passed';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN
    RAISE NOTICE 'All complaint security tests passed; fixtures rolled back';
  END;
END;
$$;