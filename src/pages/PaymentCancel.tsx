import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { XCircle, ArrowLeft, ShoppingCart } from 'lucide-react';

export default function PaymentCancel() {
  const navigate = useNavigate();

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
            <CardHeader>
              <div className="text-center">
                <XCircle className="h-16 w-16 mx-auto mb-4 text-orange-500" />
                <CardTitle className="text-2xl font-bold text-orange-600">
                  Pagamento Cancelado
                </CardTitle>
                <p className="text-muted-foreground mt-2">
                  Sua compra foi cancelada
                </p>
              </div>
            </CardHeader>
            
            <CardContent className="text-center space-y-6">
              <p className="text-muted-foreground">
                Não se preocupe! Nenhuma cobrança foi realizada. Você pode tentar novamente quando quiser.
              </p>
              
              <div className="flex gap-4 justify-center">
                <Button variant="outline" onClick={() => navigate('/')}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar ao Início
                </Button>
                <Button onClick={() => navigate('/')}>
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Continuar Comprando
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