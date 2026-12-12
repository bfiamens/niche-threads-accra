CREATE TABLE public.photo_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  contact text NOT NULL,
  note text NOT NULL DEFAULT '',
  photo_path text NOT NULL UNIQUE,
  handled boolean NOT NULL DEFAULT false,
  CONSTRAINT photo_requests_name_length CHECK (char_length(name) BETWEEN 2 AND 120),
  CONSTRAINT photo_requests_contact_length CHECK (char_length(contact) BETWEEN 5 AND 254),
  CONSTRAINT photo_requests_note_length CHECK (char_length(note) <= 2000),
  CONSTRAINT photo_requests_path_format CHECK (photo_path ~ '^incoming/[a-f0-9-]{36}\.(jpg|png|webp)$')
);
GRANT INSERT ON public.photo_requests TO anon, authenticated;
GRANT SELECT, UPDATE ON public.photo_requests TO authenticated;
GRANT ALL ON public.photo_requests TO service_role;
ALTER TABLE public.photo_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX photo_requests_created_at_idx ON public.photo_requests (created_at DESC);
CREATE POLICY "Shoppers can create photo requests" ON public.photo_requests
  FOR INSERT TO anon, authenticated
  WITH CHECK (photo_path LIKE 'incoming/%' AND handled = false);
CREATE POLICY "Owners can read photo requests" ON public.photo_requests
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners can update photo requests" ON public.photo_requests
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Shoppers can upload request photos" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    bucket_id = 'photo-requests'
    AND (storage.foldername(name))[1] = 'incoming'
    AND name ~ '^incoming/[a-f0-9-]{36}\.(jpg|png|webp)$'
  );
CREATE POLICY "Owners can read request photos" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'photo-requests' AND (select public.has_role((select auth.uid()), 'admin')));