
-- Lock down SECURITY DEFINER functions and analytics inserts
REVOKE ALL ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.grant_admin_on_verify() FROM PUBLIC, anon, authenticated;

-- Tighten blog_post_views: only allow inserts referencing a real published post,
-- and reject client-supplied ip_hash / country (must be null from clients).
DROP POLICY IF EXISTS "Anyone insert view" ON public.blog_post_views;
CREATE POLICY "Insert view for published post" ON public.blog_post_views
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.blog_posts p WHERE p.id = blog_post_views.post_id AND p.status = 'published')
    AND ip_hash IS NULL
    AND country IS NULL
  );
