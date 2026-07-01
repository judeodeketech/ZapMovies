-- Restrict profiles SELECT to authenticated users only and drop email from public exposure.
DROP POLICY IF EXISTS "Profiles are publicly readable" ON public.profiles;

CREATE POLICY "Authenticated users can read profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

-- Ensure anon has no SELECT (revoke any prior grant if present).
REVOKE SELECT ON public.profiles FROM anon;