import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface FeaturedTrack {
  id: string;
  track_id: string;
  badge_type: 'release' | 'hit' | 'pre-save';
  pre_save_url: string | null;
  tracks: {
    id: string;
    title: string;
    cover_url: string | null;
    artists: {
      name: string;
    } | null;
  };
}

export const useFeaturedTrack = () => {
  const [featuredTrack, setFeaturedTrack] = useState<FeaturedTrack | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedTrack();
  }, []);

  const fetchFeaturedTrack = async () => {
    try {
      const { data, error } = await supabase
        .from('featured_tracks')
        .select(`
          id,
          track_id,
          badge_type,
          pre_save_url,
          tracks (
            id,
            title,
            cover_url,
            artists (name)
          )
        `)
        .eq('is_active', true)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      // Add 1 second delay to show loading animation
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setFeaturedTrack(data as FeaturedTrack);
    } catch (error) {
      console.error('Error fetching featured track:', error);
      setFeaturedTrack(null);
    } finally {
      setIsLoading(false);
    }
  };

  return { featuredTrack, isLoading, refetch: fetchFeaturedTrack };
};