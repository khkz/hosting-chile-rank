-- 1. has_role: las políticas que lo usan aplican solo a cuentas con sesión
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname FROM pg_policies
    WHERE schemaname = 'public'
      AND roles && ARRAY['public','anon']::name[]
      AND concat(qual, ' ', with_check) ~ 'has_role\('
  LOOP
    EXECUTE format('ALTER POLICY %I ON %I.%I TO authenticated', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      -- Solo se responde sobre la propia cuenta; el servidor y el propietario de la base pueden consultar cualquiera.
      AND (
        _user_id = auth.uid()
        OR coalesce(auth.jwt() ->> 'role', '') = 'service_role'
        OR session_user IN ('postgres', 'supabase_admin')
      )
  )
$function$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- 2. Tablas de caché: fuera las reglas de escritura abiertas (solo escribe service_role)
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT tablename, policyname FROM pg_policies
    WHERE schemaname = 'public'
      AND cmd IN ('INSERT', 'UPDATE')
      AND (qual = 'true' OR with_check = 'true')
      AND tablename IN ('asn_data_cache','asn_search_cache','reverse_ip_cache','dns_info','ssl_info','tech_stack',
                        'domain_analysis','domain_categories','domain_trends','job_boards_data','performance_metrics')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- 3. domains: sin lectura irrestricta (queda la regla "propias o sin dueño")
DROP POLICY IF EXISTS "Public can view basic domain info" ON public.domains;

-- 4. Envíos que ahora registra solo el servidor
DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contact_submissions;
DROP POLICY IF EXISTS "Anyone can submit reviews" ON public.hosting_review_submissions;
DROP POLICY IF EXISTS "Anyone can submit lead" ON public.seo_audit_leads;
DROP POLICY IF EXISTS "Anyone can vote" ON public.complaint_votes;
DROP POLICY IF EXISTS "Anonymous can add helpful votes" ON public.review_helpful_votes;
DROP POLICY IF EXISTS "Users can add helpful votes" ON public.review_helpful_votes;
REVOKE INSERT ON public.contact_submissions, public.hosting_review_submissions, public.seo_audit_leads,
  public.complaint_votes, public.review_helpful_votes FROM anon, authenticated;

-- 5. Consultas por dominios: abiertas, pero con contenido acotado
DROP POLICY IF EXISTS "Anyone can submit inquiries" ON public.domain_inquiries;
CREATE POLICY "Anyone can submit a new inquiry" ON public.domain_inquiries
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'new'::public.inquiry_status
    AND email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    AND char_length(email) <= 254
    AND (name IS NULL OR char_length(name) <= 120)
    AND (phone IS NULL OR char_length(phone) <= 40)
    AND (message IS NULL OR char_length(message) <= 2000)
    AND (offer_amount IS NULL OR offer_amount >= 0)
  );

-- 6. Reseñas: el autor nunca decide el estado ni la marca de verificado
DROP POLICY IF EXISTS "Users can create reviews" ON public.hosting_reviews;
CREATE POLICY "Users can create reviews" ON public.hosting_reviews
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'pending'::public.review_status);

DROP POLICY IF EXISTS "Users can update their pending reviews" ON public.hosting_reviews;
CREATE POLICY "Users can update their pending reviews" ON public.hosting_reviews
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'pending'::public.review_status)
  WITH CHECK (user_id = auth.uid() AND status = 'pending'::public.review_status);

CREATE OR REPLACE FUNCTION public.guard_review_author_write()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('postgres', 'service_role', 'supabase_admin') THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Review write not permitted' USING ERRCODE = '42501';
  END IF;
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN NEW;
  END IF;

  -- Autor: la moderación y la verificación las decide un administrador.
  NEW.status := 'pending'::public.review_status;
  NEW.is_verified_customer := false;
  NEW.verification_method := NULL;
  NEW.moderation_notes := NULL;
  NEW.moderated_by := NULL;
  NEW.moderated_at := NULL;
  IF TG_OP = 'INSERT' THEN
    NEW.helpful_count := 0;
  ELSE
    NEW.helpful_count := OLD.helpful_count;
    NEW.user_id := OLD.user_id;
    NEW.company_id := OLD.company_id;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS guard_review_author_write ON public.hosting_reviews;
CREATE TRIGGER guard_review_author_write
  BEFORE INSERT OR UPDATE ON public.hosting_reviews
  FOR EACH ROW EXECUTE FUNCTION public.guard_review_author_write();

-- 7. Empresas: la cuenta dueña solo edita los campos de su perfil
DROP POLICY IF EXISTS "Providers can update their own company" ON public.hosting_companies;
CREATE POLICY "Providers can update their own company" ON public.hosting_companies
  FOR UPDATE TO authenticated
  USING (claimed_by = auth.uid())
  WITH CHECK (claimed_by = auth.uid());

CREATE OR REPLACE FUNCTION public.guard_provider_company_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
DECLARE
  editable text[] := ARRAY['name','description','website','logo_url','contact_email','contact_phone',
                           'contact_address','contact_hours','datacenter_location','year_founded',
                           'technologies','social_media','updated_at'];
BEGIN
  -- Procesos internos de confianza (recalcular notas, tareas del servidor).
  IF current_user IN ('postgres', 'service_role', 'supabase_admin') THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Company update not permitted' USING ERRCODE = '42501';
  END IF;
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN NEW;
  END IF;

  -- Cierre por defecto: cualquier columna nueva queda protegida.
  IF (to_jsonb(NEW) - editable) IS DISTINCT FROM (to_jsonb(OLD) - editable) THEN
    RAISE EXCEPTION 'Only the company profile fields can be changed' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS guard_provider_company_update ON public.hosting_companies;
CREATE TRIGGER guard_provider_company_update
  BEFORE UPDATE ON public.hosting_companies
  FOR EACH ROW EXECUTE FUNCTION public.guard_provider_company_update();

-- 8. Tareas programadas: secreto en Vault, comprobado en la base
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM vault.secrets WHERE name = 'cron_service_secret') THEN
    PERFORM vault.create_secret(
      replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
      'cron_service_secret',
      'Secreto que pg_cron envía a las edge functions programadas'
    );
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.verify_cron_secret(_candidate text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT _candidate IS NOT NULL
    AND length(_candidate) >= 32
    AND EXISTS (
      SELECT 1 FROM vault.decrypted_secrets
      WHERE name = 'cron_service_secret' AND decrypted_secret = _candidate
    )
$function$;

REVOKE ALL ON FUNCTION public.verify_cron_secret(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_cron_secret(text) TO service_role;

SELECT cron.schedule('sitemap-monitor-daily', '0 8 * * *', $cron$
  SELECT net.http_post(
    url := 'https://oegvwjxrlmtwortyhsrv.supabase.co/functions/v1/sitemap-monitor',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret',
      (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_service_secret')),
    body := '{}'::jsonb
  ) AS request_id;
$cron$);

SELECT cron.schedule('uptime-monitor-hourly', '0 * * * *', $cron$
  SELECT net.http_post(
    url := 'https://oegvwjxrlmtwortyhsrv.supabase.co/functions/v1/uptime-monitor',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret',
      (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_service_secret')),
    body := '{}'::jsonb
  ) AS request_id;
$cron$);

SELECT cron.schedule('price-monitor-weekly', '0 9 * * 1', $cron$
  SELECT net.http_post(
    url := 'https://oegvwjxrlmtwortyhsrv.supabase.co/functions/v1/price-monitor',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret',
      (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_service_secret')),
    body := '{}'::jsonb
  ) AS request_id;
$cron$);