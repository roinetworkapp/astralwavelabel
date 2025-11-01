-- Create external_links table for managing site links
CREATE TABLE public.external_links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  link_type TEXT NOT NULL CHECK (link_type IN ('store', 'radio', 'playlist')),
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(link_type, is_active) DEFERRABLE INITIALLY DEFERRED
);

-- Enable RLS
ALTER TABLE public.external_links ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Everyone can view active external links" 
ON public.external_links 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage external links" 
ON public.external_links 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_external_links_updated_at
BEFORE UPDATE ON public.external_links
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default links
INSERT INTO public.external_links (link_type, name, url) VALUES
('store', 'Beatport Store', 'https://www.beatport.com'),
('radio', 'Astral Wave Radio', 'https://example.com/radio'),
('playlist', 'Spotify Playlist', 'https://open.spotify.com/playlist/example');