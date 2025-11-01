import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { unslugify } from '@/lib/slugify';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useShare } from '@/hooks/useShare';
import { Download, Instagram, Youtube, Music, Share, ExternalLink } from 'lucide-react';

interface Artist {
  id: string;
  name: string;
  bio: string | null;
  image_url: string | null;
  cover_header_url: string | null;
  spotify_embed: string | null;
  youtube_embed: string | null;
  social_links: any;
  presskit_url: string | null;
  contact_booking: string | null;
  booker_whatsapp: string | null;
  management_email: string | null;
  astral_contact_email: string | null;
  instagram_url?: string | null;
  youtube_url?: string | null;
  soundcloud_url?: string | null;
  spotify_url?: string | null;
  tiktok_url?: string | null;
}

interface Track {
  id: string;
  title: string;
  cover_url: string | null;
  price: number;
  genre: string | null;
  release_date: string | null;
}

const ArtistDetail = () => {
  const { artistName } = useParams<{ artistName: string }>();
  const navigate = useNavigate();
  const { share } = useShare();
  const [artist, setArtist] = useState<Artist | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    if (artistName) {
      fetchArtist();
    }
  }, [artistName]);

  useEffect(() => {
    if (artist?.id) {
      fetchArtistTracks();
    }
  }, [artist?.id]);

  const fetchArtist = async () => {
    try {
      const searchName = unslugify(artistName!);
      const { data, error } = await supabase
        .from('artists')
        .select('*')
        .ilike('name', `%${searchName}%`)
        .single();

      if (error) throw error;
      setArtist(data);
    } catch (error) {
      console.error('Error fetching artist:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchArtistTracks = async () => {
    try {
      if (!artist?.id) return;
      
      const { data, error } = await supabase
        .from('tracks')
        .select('id, title, cover_url, price, genre, release_date')
        .eq('artist_id', artist.id)
        .order('release_date', { ascending: false });

      if (error) throw error;
      setTracks(data || []);
    } catch (error) {
      console.error('Error fetching artist tracks:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando artista...</p>
        </div>
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Artista não encontrado</h1>
          <Button onClick={() => navigate('/artists')}>
            Voltar para Artistas
          </Button>
        </div>
      </div>
    );
  }

  const renderSpotifyEmbed = (embedCode: string) => {
    // Check if it's an iframe
    if (embedCode.includes('<iframe')) {
      return (
        <div 
          className="w-full"
          dangerouslySetInnerHTML={{ __html: embedCode }}
        />
      );
    }
    
    // Check if it's a Spotify URL
    if (embedCode.includes('spotify.com')) {
      const spotifyUrl = embedCode.replace('https://open.spotify.com/', 'https://open.spotify.com/embed/');
      return (
        <iframe
          src={spotifyUrl}
          width="100%"
          height="500"
          frameBorder="0"
          allowTransparency={true}
          allow="encrypted-media"
          className="rounded-lg"
        />
      );
    }
    
    return null;
  };

  const renderYouTubeEmbed = (embedCode: string) => {
    // Check if it's an iframe
    if (embedCode.includes('<iframe')) {
      return (
        <div 
          className="w-full"
          dangerouslySetInnerHTML={{ __html: embedCode }}
        />
      );
    }
    
    // Check if it's a YouTube URL
    if (embedCode.includes('youtube.com') || embedCode.includes('youtu.be')) {
      let videoId = '';
      
      if (embedCode.includes('youtube.com/watch?v=')) {
        videoId = embedCode.split('youtube.com/watch?v=')[1].split('&')[0];
      } else if (embedCode.includes('youtu.be/')) {
        videoId = embedCode.split('youtu.be/')[1].split('?')[0];
      } else if (embedCode.includes('youtube.com/embed/')) {
        videoId = embedCode.split('youtube.com/embed/')[1].split('?')[0];
      }
      
      if (videoId) {
        return (
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            width="100%"
            height="315"
            frameBorder="0"
            allowFullScreen
            className="rounded-lg"
          />
        );
      }
    }
    
    return null;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 pt-24 mb-8">
        <nav className="text-sm text-muted-foreground">
          <span className="cursor-pointer hover:text-foreground" onClick={() => navigate('/')}>
            HOME
          </span>
          <span className="mx-2">/</span>
          <span className="cursor-pointer hover:text-foreground" onClick={() => navigate('/artists')}>
            ARTISTAS
          </span>
          <span className="mx-2">/</span>
          <span className="text-foreground">{artist.name}</span>
        </nav>
        
        <div className="flex justify-end mt-4">
          <button 
            onClick={() => share({ 
              title: `${artist?.name} - Astral Wave`,
              text: `Conheça ${artist?.name}, artista da Astral Wave!`,
            })}
            className="flex items-center space-x-2 text-sm font-medium hover:text-primary transition-colors cursor-pointer"
          >
            <span>{t('artist.share')}</span>
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <Share className="h-3 w-3 text-primary-foreground" />
            </div>
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative h-96 lg:h-[500px] overflow-hidden mb-16">
        {artist.cover_header_url ? (
          <img
            src={artist.cover_header_url}
            alt={artist.name}
            className="w-full h-full object-cover"
          />
        ) : artist.image_url ? (
          <img
            src={artist.image_url}
            alt={artist.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-primary flex items-center justify-center">
            <span className="text-6xl font-bold text-primary-foreground">{artist.name.charAt(0)}</span>
          </div>
        )}
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
        
        {/* Content */}
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 pb-12">
            <div className="grid lg:grid-cols-2 gap-8 items-end">
              <div>
                <h1 className="text-5xl lg:text-7xl font-bold text-white text-glow">
                  {artist.name}
                </h1>
              </div>
              
              {/* Artist Photo */}
              {artist.image_url && (
                <div className="flex justify-end">
                  <div className="w-32 h-32 lg:w-40 lg:h-40 rounded-full overflow-hidden border-4 border-white/20">
                    <img
                      src={artist.image_url}
                      alt={artist.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 mb-20">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Bio Section */}
          <div className="lg:col-span-2">
            {artist.bio && (
              <>
                <h2 className="text-2xl font-bold mb-6 flex items-center">
                  <span className="w-8 h-px bg-primary mr-4"></span>
                  {t('artist.biography')}
                </h2>
                
                <div className="prose prose-invert max-w-none mb-12">
                  {artist.bio.split('\n\n').map((paragraph, index) => (
                    <p key={index} className="text-muted-foreground leading-relaxed mb-4">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </>
            )}

            {/* Spotify Embed */}
            {artist.spotify_embed && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6 flex items-center">
                  <span className="w-8 h-px bg-primary mr-4"></span>
                  {t('artist.spotify')}
                </h2>
                
                <div className="bg-card border border-border rounded-lg p-6 max-w-2xl mx-auto">
                  {renderSpotifyEmbed(artist.spotify_embed)}
                </div>
              </div>
            )}

            {/* YouTube Embed */}
            {artist.youtube_embed && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6 flex items-center">
                  <span className="w-8 h-px bg-primary mr-4"></span>
                  YouTube
                </h2>
                
                <div className="bg-card border border-border rounded-lg p-6 max-w-2xl mx-auto">
                  {renderYouTubeEmbed(artist.youtube_embed)}
                </div>
              </div>
            )}

            {/* Released by Astral Wave */}
            {tracks.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6 flex items-center">
                  <span className="w-8 h-px bg-primary mr-4"></span>
                  {t('artist.releasedBy')}
                </h2>
                
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {tracks.map((track) => (
                    <Card 
                      key={track.id} 
                      className="music-card cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => navigate(`/music/${track.id}`)}
                    >
                      <CardContent className="p-4">
                        <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-3">
                          {track.cover_url ? (
                            <img 
                              src={track.cover_url} 
                              alt={track.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-primary flex items-center justify-center">
                              <Music className="h-8 w-8 text-primary-foreground" />
                            </div>
                          )}
                        </div>
                        <h3 className="font-semibold truncate">{track.title}</h3>
                        {track.genre && (
                          <p className="text-sm text-muted-foreground">{track.genre}</p>
                        )}
                        {track.price && (
                          <p className="text-sm font-medium text-primary">R$ {track.price.toFixed(2)}</p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Contact & Booking */}
          <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <span className="w-8 h-px bg-primary mr-4"></span>
              {t('artist.contact')}
            </h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-sm mb-2">{t('artist.bookings')}</h3>
                <a 
                  href={`mailto:${artist.contact_booking || 'booking@welvrave.com'}`}
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {artist.contact_booking || 'booking@welvrave.com'}
                </a>
                {artist.booker_whatsapp && (
                  <div className="mt-3">
                    <Button 
                      asChild
                      variant="default"
                      size="sm"
                      className="w-full"
                    >
                      <a 
                        href={artist.booker_whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Contratar
                      </a>
                    </Button>
                  </div>
                )}
              </div>
              
              <div>
                <h3 className="font-semibold text-sm mb-2">{t('artist.management')}</h3>
                <a 
                  href={`mailto:${artist.management_email || 'mgmt@welvrave.com'}`}
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {artist.management_email || 'mgmt@welvrave.com'}
                </a>
              </div>
              
              <div>
                <h3 className="font-semibold text-sm mb-2">{t('artist.astralWave')}</h3>
                <a 
                  href={`mailto:${artist.astral_contact_email || 'contato@astralwave.com'}`}
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {artist.astral_contact_email || 'contato@astralwave.com'}
                </a>
              </div>

              {/* Social Media Links */}
              {(artist.instagram_url || artist.youtube_url || artist.soundcloud_url || artist.spotify_url || artist.tiktok_url) && (
                <div className="pt-4">
                  <h3 className="font-semibold text-sm mb-3">REDES SOCIAIS</h3>
                  <div className="flex gap-2 flex-wrap">
                    {artist.instagram_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={artist.instagram_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                          <Instagram className="h-4 w-4" />
                          Instagram
                        </a>
                      </Button>
                    )}
                    {artist.youtube_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={artist.youtube_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                          <Youtube className="h-4 w-4" />
                          YouTube
                        </a>
                      </Button>
                    )}
                    {artist.soundcloud_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={artist.soundcloud_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                          <Music className="h-4 w-4" />
                          SoundCloud
                        </a>
                      </Button>
                    )}
                    {artist.spotify_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={artist.spotify_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                          <Music className="h-4 w-4" />
                          Spotify
                        </a>
                      </Button>
                    )}
                    {artist.tiktok_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={artist.tiktok_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                          <ExternalLink className="h-4 w-4" />
                          TikTok
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              )}
              
              {artist.presskit_url && (
                <div className="pt-4">
                  <Button 
                    asChild
                    variant="outline"
                    className="w-full flex items-center gap-2"
                  >
                    <a 
                      href={artist.presskit_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="h-4 w-4" />
                      {t('artist.presskit')}
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArtistDetail;