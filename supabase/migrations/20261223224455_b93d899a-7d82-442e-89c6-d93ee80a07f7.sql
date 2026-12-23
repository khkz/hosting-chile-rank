-- La lectura pública de registros DNS queda limitada a los registros compartidos (sin dueño),
-- mediante la regla existente "(auth.uid() = user_id) OR (user_id IS NULL)".
-- Se elimina la regla sin condición, que además exponía cualquier registro con dueño.
DROP POLICY IF EXISTS "Public can read dns_info" ON public.dns_info;