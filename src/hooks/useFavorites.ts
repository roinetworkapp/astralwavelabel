import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

export const useFavorites = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchFavorites();
    } else {
      setFavorites([]);
      setIsLoading(false);
    }
  }, [user]);

  const fetchFavorites = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('track_id')
        .eq('user_id', user.id);

      if (error) throw error;

      setFavorites(data?.map(f => f.track_id) || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = async (trackId: string) => {
    if (!user) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para favoritar músicas",
        variant: "destructive",
      });
      return;
    }

    const isFavorite = favorites.includes(trackId);

    try {
      if (isFavorite) {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('track_id', trackId);

        if (error) throw error;

        setFavorites(prev => prev.filter(id => id !== trackId));
        toast({
          title: t('toast.removedFromFavorites'),
          variant: "default",
        });
      } else {
        const { error } = await supabase
          .from('favorites')
          .insert({ user_id: user.id, track_id: trackId });

        if (error) throw error;

        setFavorites(prev => [...prev, trackId]);
        toast({
          title: t('toast.addedToFavorites'),
          variant: "default",
        });
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const isFavorite = (trackId: string) => favorites.includes(trackId);

  return {
    favorites,
    isLoading,
    toggleFavorite,
    isFavorite,
  };
};