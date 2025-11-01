-- Add WAV file URL field to tracks table for downloadable music files
ALTER TABLE public.tracks 
ADD COLUMN wav_file_url text;