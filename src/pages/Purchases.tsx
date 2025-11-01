import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/formatPrice';
import { Badge } from '@/components/ui/badge';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ArrowLeft, Download, ShoppingBag } from 'lucide-react';

interface Purchase {
  id: string;
  amount: number;
  currency: string;
  status: string;
  download_url: string | null;
  created_at: string;
  can_download?: boolean;
  tracks: {
    id: string;
    title: string;
    cover_url: string;
    wav_file_url: string | null;
    artists?: { name: string } | null;
  };
}

export default function Purchases() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    
    fetchPurchases();
  }, [user, navigate]);

  const fetchPurchases = async () => {
    if (!user) return;

    try {
      // Fetch orders
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select(`
          id,
          amount,
          currency,
          status,
          download_url,
          created_at,
          tracks:track_id (
            id,
            title,
            cover_url,
            wav_file_url,
            artists:artist_id(name)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      // Fetch user roles to check download access
      const { data: userRole, error: roleError } = await supabase
        .from('user_roles')
        .select('download_access, allowed_track_ids')
        .eq('user_id', user.id)
        .maybeSingle();

      if (roleError) console.error('Error fetching user role:', roleError);

      // Combine orders with available downloads based on user permissions
      type PurchaseWithFlag = Purchase & { can_download: boolean };
      const enhancedPurchases: PurchaseWithFlag[] = (orders?.map(order => {
        const hasGeneralDownloadAccess = userRole?.download_access || false;
        const hasTrackAccess = userRole?.allowed_track_ids?.includes(order.tracks.id) || false;
        const hasPaidAccess = order.status === 'paid';
        
        // User can download if they have general access, specific track access, or paid for it
        const canDownload = hasGeneralDownloadAccess || hasTrackAccess || hasPaidAccess;
        
        return {
          ...order,
          can_download: !!(canDownload && order.tracks.wav_file_url)
        } as PurchaseWithFlag;
      }) || []) as PurchaseWithFlag[];

      // If admin granted access, include those tracks as well (even without a purchase)
      let adminPurchases: PurchaseWithFlag[] = [];
      if (userRole?.download_access) {
        const { data: allTracks, error: tracksError } = await supabase
          .from('tracks')
          .select(`
            id,
            title,
            cover_url,
            wav_file_url,
            artists:artist_id(name)
          `)
          .not('wav_file_url', 'is', null);
        if (!tracksError && allTracks) {
          adminPurchases = allTracks.map((t: any) => ({
            id: `admin-${t.id}`,
            amount: 0,
            currency: 'BRL',
            status: 'granted',
            download_url: null,
            created_at: new Date().toISOString(),
            can_download: !!t.wav_file_url,
            tracks: t,
          }));
        }
      } else if (userRole?.allowed_track_ids?.length) {
        const { data: specificTracks, error: tracksError } = await supabase
          .from('tracks')
          .select(`
            id,
            title,
            cover_url,
            wav_file_url,
            artists:artist_id(name)
          `)
          .in('id', userRole.allowed_track_ids)
          .not('wav_file_url', 'is', null);
        if (!tracksError && specificTracks) {
          adminPurchases = specificTracks.map((t: any) => ({
            id: `admin-${t.id}`,
            amount: 0,
            currency: 'BRL',
            status: 'granted',
            download_url: null,
            created_at: new Date().toISOString(),
            can_download: !!t.wav_file_url,
            tracks: t,
          }));
        }
      }

      // Deduplicate by track id, prefer actual orders
      const combined = [...enhancedPurchases];
      const seen = new Set(combined.map(p => p.tracks.id));
      for (const ap of adminPurchases) {
        if (!seen.has(ap.tracks.id)) combined.push(ap);
      }

      setPurchases(combined);
    } catch (error) {
      console.error('Error fetching purchases:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'failed': return 'bg-red-500';
      case 'canceled': return 'bg-gray-500';
      case 'granted': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid': return 'Pago';
      case 'pending': return 'Pendente';
      case 'failed': return 'Falhou';
      case 'canceled': return 'Cancelado';
      case 'granted': return 'Liberado';
      default: return status;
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
          
          <h1 className="text-4xl lg:text-5xl font-bold mb-8">{t('purchases.title')}</h1>
          
          {isLoading ? (
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Carregando compras...</p>
            </div>
          ) : purchases.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-xl text-muted-foreground">{t('purchases.empty')}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {purchases.map((purchase) => (
                <div key={purchase.id} className="bg-card border border-border rounded-lg p-6">
                  <div className="flex items-start space-x-4">
                    <img
                      src={purchase.tracks.cover_url || '/placeholder.svg'}
                      alt={purchase.tracks.title}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-lg">{purchase.tracks.title}</h3>
                          <p className="text-muted-foreground">{purchase.tracks.artists?.name || 'Artista Desconhecido'}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">{formatPrice(purchase.amount)}</p>
                          <Badge className={getStatusColor(purchase.status)}>
                            {getStatusText(purchase.status)}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-muted-foreground">
                          Comprado em {new Date(purchase.created_at).toLocaleDateString('pt-BR')}
                        </p>
                        
                        {purchase.can_download && purchase.tracks.wav_file_url && (
                          <Button size="sm" asChild>
                            <a href={purchase.tracks.wav_file_url} download>
                              <Download className="h-4 w-4 mr-2" />
                              {t('purchases.download')}
                            </a>
                          </Button>
                        )}
                      </div>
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