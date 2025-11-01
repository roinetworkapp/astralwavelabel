-- Add pre-save fields to tracks table
ALTER TABLE public.tracks ADD COLUMN track_type TEXT DEFAULT 'release' CHECK (track_type IN ('release', 'pre-save'));
ALTER TABLE public.tracks ADD COLUMN pre_save_url TEXT;

-- Update existing tracks to have 'release' type
UPDATE public.tracks SET track_type = 'release' WHERE track_type IS NULL;