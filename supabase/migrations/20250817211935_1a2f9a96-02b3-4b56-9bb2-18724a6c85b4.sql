-- Add Spotify and YouTube embed fields to tracks table
ALTER TABLE public.tracks 
ADD COLUMN spotify_embed text,
ADD COLUMN youtube_embed text;

-- Add header/cover image field to artists table for artist profile page
ALTER TABLE public.artists 
ADD COLUMN cover_header_url text;