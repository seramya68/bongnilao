-- ONLY RUN AT COORDINATED PRODUCTION CUTOVER AFTER VERIFYING SITE FILES
-- Remove publicly readable GGAI URLs in characters; character_links becomes the only source.
UPDATE public.characters SET ggai_url = NULL WHERE ggai_url IS NOT NULL;
DROP POLICY IF EXISTS character_links_public_read ON public.character_links;
REVOKE SELECT ON public.character_links FROM anon;
-- Admin needs to continue reading/updating links, so keep authenticated SELECT grant with RLS admin policy.
GRANT SELECT ON public.character_links TO authenticated;
-- The existing admin-only policy must remain enabled.
