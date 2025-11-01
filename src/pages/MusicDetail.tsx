import { formatPrice } from '@/lib/formatPrice';
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Play, ShoppingCart, ArrowLeft, Heart, Share2, Music2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFavorites } from '@/hooks/useFavorites';
import { useAuth } from '@/contexts/AuthContext';
import { PreSaveModal } from '@/components/PreSaveModal';

interface Track {
  id: string;
  title: string;
  artist_id: string | null;
  cover_url: string | null;
  audio_url: string | null;
  duration: number | null;
  price: number | null;
  genre: string | null;
  description: string | null;
  release_date: string | null;
  track_type?: string;
  pre_save_url?: string | null;
  artists?: { name: string } | null;
}

export default function MusicDetail() {
  const { trackId } = useParams<{ trackId: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { toggleFavorite, isFavorite } = useFavorites();
  const [track, setTrack] = useState<Track | null>(null);
  const [relatedTracks, setRelatedTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [preSaveModal, setPreSaveModal] = useState<{
    isOpen: boolean;
    track: Track | null;
  }>({ isOpen: false, track: null });

  useEffect(() => {
    if (trackId) {
      fetchTrack();
      fetchRelatedTracks();
    }
  }, [trackId]);

  const fetchTrack = async () => {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select(`
          *,
          artists:artist_id(name)
        `)
        .eq('id', trackId)
        .single();

      if (error) throw error;
      setTrack(data);
    } catch (error) {
      console.error('Error fetching track:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRelatedTracks = async () => {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select(`
          *,
          artists:artist_id(name)
        `)
        .neq('id', trackId)
        .order('created_at', { ascending: false })
        .limit(3);

      if (error) throw error;
      setRelatedTracks(data || []);
    } catch (error) {
      console.error('Error fetching related tracks:', error);
    }
  };

  const formatDuration = (duration: number | null) => {
    if (!duration) return 'N/A';
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatReleaseDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando música...</p>
        </div>
      </div>
    );
  }

  if (!track) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Música não encontrada</h1>
          <Button onClick={() => navigate('/')}>
            Voltar ao Início
          </Button>
        </div>
      </div>
    );
  }

  const handleBuyNow = () => {
    // Redirecionar diretamente para página de compra
    if (track) {
      console.log('Redirecionando para compra direta:', track);
      // Aqui seria integrado com Stripe ou sistema de pagamento
      window.location.href = `/checkout/${track.id}`;
    }
  };

  const handlePreSave = () => {
    if (track && track.track_type === 'pre-save') {
      setPreSaveModal({ isOpen: true, track });
    }
  };

  const handleBuyOrPreSave = () => {
    if (track?.track_type === 'pre-save') {
      handlePreSave();
    } else {
      handleBuyNow();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header with back button */}
      <div className="pt-24 pb-8">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('musicDetail.backToMusic')}
          </Button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Album Art */}
          <div className="relative">
            <div className="aspect-square relative overflow-hidden rounded-lg group">
              <img
                src={track.cover_url || '/placeholder.svg'}
                alt={`${track.title} - ${track.artists?.name || 'Artista Desconhecido'}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              
              {/* Play Overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <Button size="lg" className="rounded-full w-20 h-20 bg-primary/90 hover:bg-primary">
                  <Play className="h-8 w-8 fill-current" />
                </Button>
              </div>
            </div>
          </div>

          {/* Track Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold mb-2">{track.title}</h1>
              <p className="text-xl text-muted-foreground mb-4">{track.artists?.name || 'Artista Desconhecido'}</p>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <span>{formatReleaseDate(track.release_date)}</span>
                {track.genre && (
                  <>
                    <span>•</span>
                    <span>{track.genre}</span>
                  </>
                )}
                <span>•</span>
                <span>{formatDuration(track.duration)}</span>
              </div>
            </div>

            {/* Price and Actions */}
            <div className="bg-card border border-border rounded-lg p-6">
              {/* Pre-Save Badge */}
              {track.track_type === 'pre-save' && (
                <div className="mb-4">
                  <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 border border-green-200">
                    <Music2 className="h-4 w-4 mr-2" />
                    Disponível para Pré-Save
                  </div>
                </div>
              )}
              
              <div className="flex items-center justify-between mb-4">
                {track.track_type === 'pre-save' ? (
                  <span className="text-2xl font-bold text-green-600">Pré-Save Gratuito</span>
                ) : (
                  <span className="text-2xl font-bold">{formatPrice(track.price || 0)}</span>
                )}
                <div className="flex space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => trackId && toggleFavorite(trackId)}
                    className={isFavorite(trackId || '') ? 'text-red-500' : ''}
                  >
                    <Heart className={`h-4 w-4 ${isFavorite(trackId || '') ? 'fill-current' : ''}`} />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-3">
                {track.track_type === 'pre-save' ? (
                  <Button 
                    size="lg" 
                    className="w-full bg-green-600 hover:bg-green-700" 
                    onClick={handleBuyOrPreSave}
                  >
                    <Music2 className="h-5 w-5 mr-2" />
                    Pré-Save no Spotify
                  </Button>
                ) : (
                  <Button size="lg" className="w-full btn-primary" onClick={handleBuyOrPreSave}>
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    {t('music.buy')} - {formatPrice(track.price || 0)}
                  </Button>
                )}
                
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="w-full"
                  onClick={() => {
                    // Scroll para a seção do Spotify
                    document.getElementById('spotify-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <Play className="h-5 w-5 mr-2" />
                  {t('music.listenNow')}
                </Button>
              </div>
            </div>

            {/* Track Details */}
            <div className="space-y-4">
              {track.description && (
                <>
                  <h3 className="text-lg font-semibold">{t('musicDetail.description')}</h3>
                  <p className="text-muted-foreground leading-relaxed">{track.description}</p>
                </>
              )}
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                <div>
                  <span className="text-sm text-muted-foreground block">{t('musicDetail.artist')}</span>
                  <span className="font-medium">{track.artists?.name || 'Artista Desconhecido'}</span>
                </div>
                {track.genre && (
                  <div>
                    <span className="text-sm text-muted-foreground block">{t('musicDetail.genre')}</span>
                    <span className="font-medium">{track.genre}</span>
                  </div>
                )}
                <div>
                  <span className="text-sm text-muted-foreground block">{t('musicDetail.duration')}</span>
                  <span className="font-medium">{formatDuration(track.duration)}</span>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground block">{t('musicDetail.releaseDate')}</span>
                  <span className="font-medium">{formatReleaseDate(track.release_date)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Spotify Section */}
      {(track as any)?.spotify_embed && (
        <div id="spotify-section" className="container mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold mb-8">Ouça no Spotify</h2>
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="max-w-4xl mx-auto">
              <div 
                dangerouslySetInnerHTML={{ 
                  __html: (track as any).spotify_embed 
                }} 
              />
            </div>
          </div>
        </div>
      )}

      {/* YouTube Section */}
      {(track as any)?.youtube_embed && (
        <div className="container mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold mb-8">Vídeo</h2>
          <div className="bg-card border border-border rounded-lg p-4 max-w-4xl mx-auto">
            <div className="aspect-video rounded-lg overflow-hidden border-2 border-primary/20">
              <div 
                className="w-full h-full"
                dangerouslySetInnerHTML={{ 
                  __html: (track as any).youtube_embed 
                }} 
              />
            </div>
          </div>
        </div>
      )}

      {/* Related Tracks */}
      {relatedTracks.length > 0 && (
        <div className="container mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold mb-8">Faixas Relacionadas</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {relatedTracks.map((relatedTrack) => (
              <div 
                key={relatedTrack.id}
                className="music-card group cursor-pointer"
                onClick={() => navigate(`/music/${relatedTrack.id}`)}
              >
                <div className="relative overflow-hidden rounded-lg mb-4">
                  <img
                    src={relatedTrack.cover_url || '/placeholder.svg'}
                    alt={`${relatedTrack.title} - ${relatedTrack.artists?.name || 'Artista Desconhecido'}`}
                    className="w-full aspect-square object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <Button size="lg" className="rounded-full w-12 h-12 bg-primary/90 hover:bg-primary">
                      <Play className="h-4 w-4 fill-current" />
                    </Button>
                  </div>
                </div>
                
                <h3 className="font-bold mb-1">{relatedTrack.title}</h3>
                <p className="text-sm text-muted-foreground">{relatedTrack.artists?.name || 'Artista Desconhecido'}</p>
                <p className="text-sm font-medium mt-2">{formatPrice(relatedTrack.price || 0)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pre-Save Modal */}
      {preSaveModal.track && (
        <PreSaveModal
          isOpen={preSaveModal.isOpen}
          onClose={() => setPreSaveModal({ isOpen: false, track: null })}
          preSaveUrl={preSaveModal.track.pre_save_url || ''}
          trackTitle={preSaveModal.track.title}
          artistName={preSaveModal.track.artists?.name || 'Artista Desconhecido'}
        />
      )}
    </div>
  );
}