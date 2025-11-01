import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CheckCircle, Download, ArrowLeft, Loader2 } from 'lucide-react';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(true);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    const processPayment = async () => {
      try {
        const paypalOrderId = searchParams.get('token'); // PayPal returns 'token' parameter
        
        if (!paypalOrderId) {
          throw new Error('Order ID não encontrado');
        }

        // Call edge function to capture the payment
        const { data, error } = await supabase.functions.invoke('capture-paypal-payment', {
          body: { paypal_order_id: paypalOrderId }
        });

        if (error) {
          throw error;
        }

        if (data.success) {
          // Get the updated order with download link
          const { data: orderData, error: orderError } = await supabase
            .from('orders')
            .select(`
              *,
              tracks:track_id (
                id,
                title,
                cover_url,
                artists:artist_id(name)
              )
            `)
            .eq('paypal_order_id', paypalOrderId)
            .single();

          if (orderError) {
            throw orderError;
          }

          setOrder(orderData);
        } else {
          throw new Error('Falha no processamento do pagamento');
        }
      } catch (err) {
        console.error('Error processing payment:', err);
        setError(err.message || 'Erro ao processar pagamento');
      } finally {
        setIsProcessing(false);
      }
    };

    processPayment();
  }, [user, navigate, searchParams]);

  if (!user) {
    return null;
  }

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-background">
        <Header 
          onLoginClick={() => {}}
          onCartClick={() => {}}
          cartItemCount={0}
        />
        
        <div className="pt-24 pb-8">
          <div className="container mx-auto px-4">
            <Card className="max-w-lg mx-auto">
              <CardContent className="pt-6">
                <div className="text-center">
                  <Loader2 className="h-16 w-16 mx-auto mb-4 text-primary animate-spin" />
                  <h1 className="text-2xl font-bold mb-2">Processando Pagamento</h1>
                  <p className="text-muted-foreground">
                    Aguarde enquanto confirmamos seu pagamento...
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header 
          onLoginClick={() => {}}
          onCartClick={() => {}}
          cartItemCount={0}
        />
        
        <div className="pt-24 pb-8">
          <div className="container mx-auto px-4">
            <Card className="max-w-lg mx-auto">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="h-16 w-16 mx-auto mb-4 bg-destructive/10 rounded-full flex items-center justify-center">
                    <span className="text-destructive text-2xl">❌</span>
                  </div>
                  <h1 className="text-2xl font-bold mb-2 text-destructive">Erro no Pagamento</h1>
                  <p className="text-muted-foreground mb-6">{error}</p>
                  <Button onClick={() => navigate('/')}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Voltar ao Início
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        
        <Footer />
      </div>
    );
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
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <div className="text-center">
                <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500" />
                <CardTitle className="text-3xl font-bold text-green-600">
                  Pagamento Confirmado!
                </CardTitle>
                <p className="text-muted-foreground mt-2">
                  Sua compra foi processada com sucesso
                </p>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {order && (
                <div className="bg-muted/50 p-6 rounded-lg">
                  <div className="flex items-start space-x-4">
                    <img
                      src={order.tracks.cover_url || '/placeholder.svg'}
                      alt={order.tracks.title}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{order.tracks.title}</h3>
                      <p className="text-muted-foreground">
                        {order.tracks.artists?.name || 'Artista Desconhecido'}
                      </p>
                      <p className="font-bold text-lg mt-2">
                        R$ {(order.amount / 100).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  
                  {order.download_url && (
                    <div className="mt-6 pt-6 border-t border-border">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">Download Disponível</h4>
                          <p className="text-sm text-muted-foreground">
                            Clique no botão para fazer o download da música
                          </p>
                        </div>
                        <Button asChild>
                          <a href={order.download_url} download>
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </a>
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              <div className="text-center space-y-4">
                <p className="text-muted-foreground">
                  Você pode acessar seus downloads a qualquer momento na seção "Minhas Compras"
                </p>
                <div className="flex gap-4 justify-center">
                  <Button variant="outline" onClick={() => navigate('/purchases')}>
                    Ver Minhas Compras
                  </Button>
                  <Button onClick={() => navigate('/')}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Voltar ao Início
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}