-- Add missing fields to demo_settings table
ALTER TABLE public.demo_settings 
ADD COLUMN facebook_url text,
ADD COLUMN soundcloud_url text,
ADD COLUMN new_demo_webhook_url text;