-- Create storage buckets for music files
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('music-files', 'music-files', true),
  ('covers', 'covers', true),
  ('audio', 'audio', true);

-- Create policies for music files bucket
CREATE POLICY "Admins can upload music files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'music-files' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can update music files" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'music-files' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can delete music files" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'music-files' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Everyone can view music files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'music-files');

-- Create policies for covers bucket
CREATE POLICY "Admins can upload covers" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'covers' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can update covers" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'covers' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can delete covers" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'covers' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Everyone can view covers" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'covers');

-- Create policies for audio bucket
CREATE POLICY "Admins can upload audio" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'audio' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can update audio" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'audio' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins can delete audio" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'audio' AND 
  has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Everyone can view audio" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'audio');