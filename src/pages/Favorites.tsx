import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFavorites } from '@/hooks/useFavorites';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/formatPrice';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ArrowLeft, Play, Heart, ShoppingCart } from 'lucide-react';

interface Track {
  id: string;
  title: string;
  cover_url: string;
  price: number;
  artists?: { name: string } | null;
}

export default function Favorites() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { favorites, toggleFavorite, isFavorite } = useFavorites();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    
    if (favorites.length > 0) {
      fetchFavoriteTracks();
    } else {
      setIsLoading(false);
    }
  }, [favorites, user, navigate]);

  const fetchFavoriteTracks = async () => {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select(`
          id,
          title,
          cover_url,
          price,
          artists:artist_id(name)
        `)
        .in('id', favorites);

      if (error) throw error;
      setTracks(data || []);
    } catch (error) {
      console.error('Error fetching favorite tracks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        onLoginClick={() => {}}
        onCartClick={() => {}}
        cartItemCount={0}
      />
      
      <div className="pt-24 pb-8">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-8"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar ao Início
          </Button>
          
          <h1 className="text-4xl lg:text-5xl font-bold mb-8">{t('favorites.title')}</h1>
          
          {isLoading ? (
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Carregando favoritos...</p>
            </div>
          ) : tracks.length === 0 ? (
            <div className="text-center py-16">
              <Heart className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-xl text-muted-foreground">{t('favorites.empty')}</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {tracks.map((track) => (
                <div key={track.id} className="music-card group cursor-pointer">
                  <div className="relative overflow-hidden rounded-lg mb-4">
                    <img
                      src={track.cover_url || '/placeholder.svg'}
                      alt={`${track.title} - ${track.artists?.name || 'Artista Desconhecido'}`}
                      className="w-full aspect-square object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <Button size="lg" className="rounded-full w-12 h-12 bg-primary/90 hover:bg-primary">
                        <Play className="h-4 w-4 fill-current" />
                      </Button>
                    </div>

                    <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-2 py-1 rounded-md text-sm font-medium">
                      {formatPrice(track.price)}
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-bold text-lg">{track.title}</h3>
                      <p className="text-muted-foreground">{track.artists?.name || 'Artista Desconhecido'}</p>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => navigate(`/music/${track.id}`)}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Ver Detalhes
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => toggleFavorite(track.id)}
                        className="text-red-500"
                      >
                        <Heart className="h-4 w-4 fill-current" />
                      </Button>
                      <Button 
                        size="sm" 
                        className="btn-primary"
                        onClick={() => navigate(`/music/${track.id}`)}
                      >
                        <ShoppingCart className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <Footer />
    </div>
  );
}