-- Add missing fields to artists table for contact information and YouTube embed
ALTER TABLE public.artists 
ADD COLUMN IF NOT EXISTS management_email text,
ADD COLUMN IF NOT EXISTS astral_contact_email text,
ADD COLUMN IF NOT EXISTS youtube_embed text;