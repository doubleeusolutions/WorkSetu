-- ============================================================================
-- WorkSetu â€” Migration 0004: Storage Buckets & Access Policies
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('worker-portfolio', 'worker-portfolio', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('job-images', 'job-images', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('verification-documents', 'verification-documents', FALSE, 10485760, ARRAY['image/jpeg', 'image/png', 'application/pdf']),
  ('chat-attachments', 'chat-attachments', FALSE, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'audio/webm', 'audio/mpeg', 'audio/ogg'])
ON CONFLICT (id) DO NOTHING;

-- Public buckets read
CREATE POLICY storage_public_read ON storage.objects
  FOR SELECT USING (bucket_id IN ('avatars', 'worker-portfolio', 'job-images'));

-- Authenticated users can upload into their own user-prefixed folder (<uid>/...)
CREATE POLICY storage_public_buckets_write_own ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('avatars', 'worker-portfolio', 'job-images')
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Private verification-documents: strictly owner or admin (use short-lived signed URLs via Edge Function)
CREATE POLICY storage_verification_docs_select ON storage.objects
  FOR SELECT USING (
    bucket_id = 'verification-documents'
    AND ((storage.foldername(name))[1] = auth.uid()::TEXT OR public.is_admin())
  );

CREATE POLICY storage_verification_docs_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'verification-documents'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Private chat-attachments: authenticated upload to own folder; read by conversation participants via signed URL
CREATE POLICY storage_chat_attachments_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'chat-attachments'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY storage_chat_attachments_select ON storage.objects
  FOR SELECT USING (
    bucket_id = 'chat-attachments'
    AND ((storage.foldername(name))[1] = auth.uid()::TEXT OR public.is_admin())
  );
