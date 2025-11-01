-- Create demos table for contact form submissions
CREATE TABLE public.demos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT,
  whatsapp TEXT,
  instagram_url TEXT, 
  spotify_url TEXT,
  youtube_url TEXT,
  audio_file_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for demos
ALTER TABLE public.demos ENABLE ROW LEVEL SECURITY;

-- Policy for admins to manage all demos
CREATE POLICY "Admins can manage demos" 
ON public.demos 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Policy for anyone to insert demos
CREATE POLICY "Anyone can insert demos" 
ON public.demos 
FOR INSERT 
WITH CHECK (true);

-- Create demo_settings table for webhook configuration
CREATE TABLE public.demo_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  accept_webhook_url TEXT,
  reject_webhook_url TEXT,
  instagram_url TEXT,
  spotify_url TEXT,
  youtube_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for demo_settings
ALTER TABLE public.demo_settings ENABLE ROW LEVEL SECURITY;

-- Policy for admins to manage demo settings
CREATE POLICY "Admins can manage demo settings" 
ON public.demo_settings 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Insert default demo settings
INSERT INTO public.demo_settings (id) VALUES (gen_random_uuid());

-- Create email_marketing_settings table
CREATE TABLE public.email_marketing_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  webhook_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for email_marketing_settings
ALTER TABLE public.email_marketing_settings ENABLE ROW LEVEL SECURITY;

-- Policy for admins to manage email marketing settings
CREATE POLICY "Admins can manage email marketing settings" 
ON public.email_marketing_settings 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Insert default email marketing settings
INSERT INTO public.email_marketing_settings (id) VALUES (gen_random_uuid());

-- Add contact_booking field to artists table
ALTER TABLE public.artists ADD COLUMN contact_booking TEXT;

-- Add trigger for updated_at on demos
CREATE TRIGGER update_demos_updated_at
BEFORE UPDATE ON public.demos
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add trigger for updated_at on demo_settings
CREATE TRIGGER update_demo_settings_updated_at
BEFORE UPDATE ON public.demo_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add trigger for updated_at on email_marketing_settings
CREATE TRIGGER update_email_marketing_settings_updated_at
BEFORE UPDATE ON public.email_marketing_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();