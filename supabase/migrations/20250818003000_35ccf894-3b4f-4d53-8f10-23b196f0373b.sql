-- Add columns to user_roles table for managing user permissions
ALTER TABLE public.user_roles ADD COLUMN IF NOT EXISTS download_access boolean DEFAULT false;
ALTER TABLE public.user_roles ADD COLUMN IF NOT EXISTS allowed_track_ids uuid[] DEFAULT ARRAY[]::uuid[];

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_roles_download_access ON public.user_roles(download_access);
CREATE INDEX IF NOT EXISTS idx_user_roles_allowed_tracks ON public.user_roles USING GIN(allowed_track_ids);