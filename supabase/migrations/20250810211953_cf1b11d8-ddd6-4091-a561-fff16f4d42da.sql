-- Create private bucket for child documents if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM storage.buckets WHERE id = 'child-documents'
  ) THEN
    INSERT INTO storage.buckets (id, name, public) VALUES ('child-documents', 'child-documents', false);
  END IF;
END $$;

-- Policies for child-documents bucket
-- Allow psychologists and admins to read documents
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Child docs readable by roles' AND tablename = 'objects' AND schemaname = 'storage'
  ) THEN
    CREATE POLICY "Child docs readable by roles"
    ON storage.objects
    FOR SELECT
    USING (
      bucket_id = 'child-documents' AND (
        public.check_user_role(auth.uid(), 'psychologist'::public.app_role) OR
        public.check_user_role(auth.uid(), 'admin'::public.app_role)
      )
    );
  END IF;
END $$;

-- Allow psychologists and admins to upload documents
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Child docs insert by roles' AND tablename = 'objects' AND schemaname = 'storage'
  ) THEN
    CREATE POLICY "Child docs insert by roles"
    ON storage.objects
    FOR INSERT
    WITH CHECK (
      bucket_id = 'child-documents' AND (
        public.check_user_role(auth.uid(), 'psychologist'::public.app_role) OR
        public.check_user_role(auth.uid(), 'admin'::public.app_role)
      )
    );
  END IF;
END $$;