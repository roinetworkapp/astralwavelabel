-- Add presskit_url field to artists table
ALTER TABLE public.artists ADD COLUMN presskit_url TEXT;

-- Create featured tracks table
CREATE TABLE public.featured_tracks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  track_id UUID REFERENCES public.tracks(id) ON DELETE CASCADE,
  badge_type TEXT NOT NULL CHECK (badge_type IN ('release', 'hit', 'pre-save')),
  pre_save_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security on featured_tracks
ALTER TABLE public.featured_tracks ENABLE ROW LEVEL SECURITY;

-- Create policies for featured_tracks
CREATE POLICY "Everyone can view active featured tracks" 
ON public.featured_tracks 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage featured tracks" 
ON public.featured_tracks 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for automatic timestamp updates on featured_tracks
CREATE TRIGGER update_featured_tracks_updated_at
BEFORE UPDATE ON public.featured_tracks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to ensure only one active featured track
CREATE OR REPLACE FUNCTION public.ensure_single_featured_track()
RETURNS TRIGGER AS $$
BEGIN
  -- If setting a track as active, deactivate all others
  IF NEW.is_active = true THEN
    UPDATE public.featured_tracks 
    SET is_active = false 
    WHERE id != NEW.id AND is_active = true;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to ensure only one active featured track
CREATE TRIGGER ensure_single_featured_track_trigger
BEFORE INSERT OR UPDATE ON public.featured_tracks
FOR EACH ROW
EXECUTE FUNCTION public.ensure_single_featured_track();