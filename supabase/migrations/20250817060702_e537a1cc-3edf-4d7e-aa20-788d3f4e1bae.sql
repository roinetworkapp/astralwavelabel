-- Adicionar campos de redes sociais na tabela artists
ALTER TABLE public.artists 
ADD COLUMN IF NOT EXISTS instagram_url text,
ADD COLUMN IF NOT EXISTS youtube_url text,
ADD COLUMN IF NOT EXISTS soundcloud_url text,
ADD COLUMN IF NOT EXISTS spotify_url text,
ADD COLUMN IF NOT EXISTS tiktok_url text;