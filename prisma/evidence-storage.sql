-- Private evidence bucket: owners manage their own folder (auth uid prefix),
-- tourism authorities (app_metadata role) can read for verification review.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('business-evidence','business-evidence',false,10485760,
  ARRAY['image/jpeg','image/png','image/webp','application/pdf'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "evidence owner insert" ON storage.objects;
CREATE POLICY "evidence owner insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'business-evidence' AND (storage.foldername(name))[1] = auth.uid()::text);
DROP POLICY IF EXISTS "evidence owner read" ON storage.objects;
CREATE POLICY "evidence owner read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'business-evidence' AND (storage.foldername(name))[1] = auth.uid()::text);
DROP POLICY IF EXISTS "evidence owner delete" ON storage.objects;
CREATE POLICY "evidence owner delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'business-evidence' AND (storage.foldername(name))[1] = auth.uid()::text);
DROP POLICY IF EXISTS "evidence authority read" ON storage.objects;
CREATE POLICY "evidence authority read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'business-evidence'
    AND coalesce(auth.jwt() -> 'app_metadata' ->> 'role','') = 'TOURISM_AUTHORITY');
