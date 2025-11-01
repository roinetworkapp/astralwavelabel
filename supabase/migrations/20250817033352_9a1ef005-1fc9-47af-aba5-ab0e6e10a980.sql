-- Add spotify_embed column to artists table
ALTER TABLE public.artists 
ADD COLUMN spotify_embed TEXT;