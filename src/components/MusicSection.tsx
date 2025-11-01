import { formatPrice } from '@/lib/formatPrice';
import { useEffect, useState } from 'react';
import { Play, ShoppingCart, Search, Music2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { PreSaveModal } from '@/components/PreSaveModal';

interface Track {
  id: string;
  title: string;
  artist: string;
  date: string;
  cover: string;
  price: number;
  track_type?: string;
  pre_save_url?: string | null;
}

interface MusicSectionProps {
  onAddToCart: (track: Track) => void;
}

export const MusicSection = ({ onAddToCart }: MusicSectionProps) => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [filteredTracks, setFilteredTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [preSaveModal, setPreSaveModal] = useState<{
    isOpen: boolean;
    track: Track | null;
  }>({ isOpen: false, track: null });
  const tracksPerPage = 9;

  const fetchTracks = async () => {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select(`
          *,
          artists:artist_id(name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedTracks = data?.map(track => ({
        id: track.id,
        title: track.title,
        artist: track.artists?.name || 'Artista Desconhecido',
        date: new Date(track.release_date).toLocaleDateString('pt-BR'),
        cover: track.cover_url || '/placeholder.svg',
        price: track.price || 0,
        track_type: track.track_type || 'release',
        pre_save_url: track.pre_save_url || null,
      })) || [];

      setTracks(formattedTracks);
      setFilteredTracks(formattedTracks);
    } catch (error) {
      console.error('Erro ao buscar músicas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTracks();
  }, []);

  useEffect(() => {
    const filtered = tracks.filter(track =>
      track.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      track.artist.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTracks(filtered);
    setCurrentPage(1);
  }, [searchTerm, tracks]);

  const totalPages = Math.ceil(filteredTracks.length / tracksPerPage);
  const startIndex = (currentPage - 1) * tracksPerPage;
  const endIndex = startIndex + tracksPerPage;
  const currentTracks = filteredTracks.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    document.getElementById('music-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePreSave = (track: Track) => {
    setPreSaveModal({ isOpen: true, track });
  };

  const handleBuyOrPreSave = (track: Track) => {
    if (track.track_type === 'pre-save') {
      handlePreSave(track);
    } else {
      onAddToCart(track);
    }
  };
  
  return (
    <section id="music-section" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold mb-4">{t('music.title')}</h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="text"
                placeholder="Pesquisar músicas ou artistas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando músicas...</p>
          </div>
        ) : filteredTracks.length === 0 ? (
          <div className="text-center">
            <p className="text-muted-foreground">
              {searchTerm ? 'Nenhuma música encontrada para esta pesquisa.' : 'Nenhuma música encontrada.'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {currentTracks.map((track) => (
            <div key={track.id} className="music-card group">
              <div 
                className="relative overflow-hidden cursor-pointer"
                onClick={() => navigate(`/music/${track.id}`)}
              >
                <img
                  src={track.cover}
                  alt={`${track.title} - ${track.artist}`}
                  className="w-full aspect-square object-cover group-hover:scale-110 transition-transform duration-500"
                />
                
                {/* Overlay with Play Button */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <Button size="lg" className="rounded-full w-16 h-16 bg-primary/90 hover:bg-primary">
                    <Play className="h-6 w-6 fill-current" />
                  </Button>
                </div>

                 {/* Price Tag ou Pre-Save Badge */}
                {track.track_type === 'pre-save' ? (
                  <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-md text-sm font-medium">
                    PRÉ-SAVE
                  </div>
                ) : (
                  <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-2 py-1 rounded-md text-sm font-medium">
                    {formatPrice(track.price)}
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{track.date}</p>
                    <h3 className="text-xl font-bold mb-2">{track.title}</h3>
                    <p className="text-muted-foreground">{track.artist}</p>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => navigate(`/music/${track.id}`)}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {t('music.listenNow')}
                  </Button>
                  {track.track_type === 'pre-save' ? (
                    <Button 
                      size="sm" 
                      className="btn-primary bg-green-600 hover:bg-green-700"
                      onClick={() => handleBuyOrPreSave(track)}
                    >
                      <Music2 className="h-4 w-4 mr-2" />
                      Pré-Save
                    </Button>
                  ) : (
                    <Button 
                      size="sm" 
                      className="btn-primary"
                      onClick={() => handleBuyOrPreSave(track)}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      {t('music.buy')}
                    </Button>
                  )}
                </div>
              </div>
              </div>
              ))}
            </div>
            
            {totalPages > 1 && (
              <div className="mt-12 flex justify-center">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                        className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                    
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          onClick={() => handlePageChange(page)}
                          isActive={currentPage === page}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                        className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}
      </div>
      
      {/* Pre-Save Modal */}
      {preSaveModal.track && (
        <PreSaveModal
          isOpen={preSaveModal.isOpen}
          onClose={() => setPreSaveModal({ isOpen: false, track: null })}
          preSaveUrl={preSaveModal.track.pre_save_url || ''}
          trackTitle={preSaveModal.track.title}
          artistName={preSaveModal.track.artist}
        />
      )}
    </section>
  );
};