import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useShare } from '@/hooks/useShare';
import { slugify } from '@/lib/slugify';
import astralWaveLogo from '/lovable-uploads/2e82b0ae-4011-4b9d-9052-c6a4bc0e2a97.png';

interface Artist {
  id: string;
  name: string;
  image: string;
  genre: string;
}

const Artists = () => {
  const navigate = useNavigate();
  const { share } = useShare();
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchArtists = async () => {
    try {
      const { data, error } = await supabase
        .from('artists')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedArtists = data?.map(artist => ({
        id: artist.id,
        name: artist.name,
        image: artist.image_url || '/placeholder.svg',
        genre: 'Electronic', // Pode ser expandido posteriormente
      })) || [];

      setArtists(formattedArtists);
    } catch (error) {
      console.error('Erro ao buscar artistas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchArtists();
  }, []);

  return (
    <div className="min-h-screen bg-background pt-24">
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 mb-8">
        <nav className="text-sm text-muted-foreground">
          <span className="cursor-pointer hover:text-foreground" onClick={() => navigate('/')}>
            HOME
          </span>
          <span className="mx-2">/</span>
          <span className="text-foreground">ARTISTS</span>
        </nav>
      </div>

      {/* Page Header */}
      <div className="container mx-auto px-4 mb-16">
        <div className="text-center">
          <h1 className="text-5xl lg:text-7xl font-bold mb-8 text-glow">
            ARTISTS
          </h1>
          <div className="flex justify-end mb-8">
            <button 
              onClick={() => share({ 
                title: 'Artistas - Astral Wave',
                text: 'Confira os incríveis artistas da Astral Wave!',
              })}
              className="flex items-center space-x-2 text-sm font-medium hover:text-primary transition-colors cursor-pointer"
            >
              <span>SHARE ON</span>
              <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                <span className="text-xs text-primary-foreground">→</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Artists Grid */}
      <div className="container mx-auto px-4 mb-20">
        {isLoading ? (
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando artistas...</p>
          </div>
        ) : artists.length === 0 ? (
          <div className="text-center">
            <p className="text-muted-foreground">Nenhum artista encontrado.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {artists.map((artist) => (
            <div
              key={artist.id}
              onClick={() => navigate(`/artists/${slugify(artist.name)}`)}
              className="artist-card group cursor-pointer"
            >
              <img
                src={artist.image}
                alt={artist.name}
                className="w-full h-full object-cover"
              />
              
              {/* Overlay content */}
              <div className="absolute inset-0 flex flex-col justify-end p-6 z-10">
                <h3 className="text-xl font-bold text-white mb-1">
                  {artist.name}
                </h3>
                <p className="text-sm text-white/80">
                  {artist.genre}
                </p>
              </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Newsletter Section */}
      <div className="bg-gradient-primary py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <img 
                src={astralWaveLogo} 
                alt="ASTRAL WAVE" 
                className="h-20 w-20 object-contain filter invert" 
              />
            </div>
          </div>
          <h3 className="text-2xl lg:text-3xl font-bold text-primary-foreground mb-8">
            GET NEWS AND UPDATES
          </h3>
          <div className="max-w-md mx-auto flex gap-2">
            <input
              type="email"
              placeholder="What's your email?"
              className="flex-1 px-4 py-3 rounded-lg bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary-foreground/50"
            />
            <button className="bg-accent text-accent-foreground hover:bg-accent/90 px-8 py-3 rounded-lg font-medium transition-colors">
              JOIN US
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Artists;