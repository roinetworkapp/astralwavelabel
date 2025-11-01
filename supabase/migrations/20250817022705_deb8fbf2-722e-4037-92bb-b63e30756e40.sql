-- Create profiles table for user information
CREATE TABLE public.profiles (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create user roles enum and table
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'user',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Create artists table
CREATE TABLE public.artists (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  bio text,
  image_url text,
  social_links jsonb DEFAULT '{}',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create music/tracks table
CREATE TABLE public.tracks (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  artist_id uuid REFERENCES public.artists(id) ON DELETE CASCADE,
  cover_url text,
  audio_url text,
  duration integer, -- in seconds
  price decimal(10,2) DEFAULT 0.00,
  genre text,
  description text,
  release_date date,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_artists_updated_at
  BEFORE UPDATE ON public.artists
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tracks_updated_at
  BEFORE UPDATE ON public.tracks
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (new.id, new.raw_user_meta_data ->> 'full_name');
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, 'user');
  
  RETURN new;
END;
$$;

-- Create trigger for new user creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RLS Policies

-- Profiles policies
CREATE POLICY "Users can view all profiles" 
  ON public.profiles FOR SELECT 
  USING (true);

CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = user_id);

-- User roles policies
CREATE POLICY "Users can view own roles" 
  ON public.user_roles FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles" 
  ON public.user_roles FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- Artists policies
CREATE POLICY "Everyone can view artists" 
  ON public.artists FOR SELECT 
  USING (true);

CREATE POLICY "Admins can manage artists" 
  ON public.artists FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- Tracks policies
CREATE POLICY "Everyone can view tracks" 
  ON public.tracks FOR SELECT 
  USING (true);

CREATE POLICY "Admins can manage tracks" 
  ON public.tracks FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- Insert sample data
INSERT INTO public.artists (name, bio, image_url) VALUES
('Blastoyz', 'Electronic music producer known for psytrance and progressive sounds', '/src/assets/blastoyz-portrait.jpg'),
('Black Muffin', 'Innovative artist blending electronic and experimental sounds', '/src/assets/black-muffin-change-cover.jpg');

INSERT INTO public.tracks (title, artist_id, cover_url, price, genre, description) VALUES
('Love Machine', (SELECT id FROM public.artists WHERE name = 'Blastoyz'), '/src/assets/love-machine-cover.jpg', 9.99, 'Psytrance', 'High-energy psytrance track with driving basslines'),
('Blueprint Legacy', (SELECT id FROM public.artists WHERE name = 'Black Muffin'), '/src/assets/blueprint-legacy-cover.jpg', 12.99, 'Progressive', 'Progressive electronic masterpiece'),
('Gokuraku', (SELECT id FROM public.artists WHERE name = 'Blastoyz'), '/src/assets/gokuraku-cover.jpg', 8.99, 'Psytrance', 'Japanese-inspired psytrance journey');