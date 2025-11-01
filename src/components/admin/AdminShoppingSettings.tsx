import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Save, ShoppingCart, CreditCard, Settings } from 'lucide-react';

interface ShoppingSettings {
  paypal_client_id: string;
  paypal_client_secret: string;
  paypal_environment: string;
  payment_success_url: string;
  payment_cancel_url: string;
  currency: string;
  tax_rate: number;
  shipping_cost: number;
  free_shipping_threshold: number;
  terms_url: string;
  privacy_url: string;
  return_policy_url: string;
  contact_email: string;
  webhook_url: string;
}

export const AdminShoppingSettings = () => {
  const [settings, setSettings] = useState<ShoppingSettings>({
    paypal_client_id: '',
    paypal_client_secret: '',
    paypal_environment: 'sandbox',
    payment_success_url: '',
    payment_cancel_url: '',
    currency: 'BRL',
    tax_rate: 0,
    shipping_cost: 0,
    free_shipping_threshold: 0,
    terms_url: '',
    privacy_url: '',
    return_policy_url: '',
    contact_email: '',
    webhook_url: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    try {
      const savedSettings = localStorage.getItem('astral_wave_shopping_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsed }));
      }
    } catch (error) {
      console.error('Error loading shopping settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Save to localStorage temporarily until database types are updated
      localStorage.setItem('astral_wave_shopping_settings', JSON.stringify(settings));

      toast({
        title: "Sucesso",
        description: "Configurações de compras salvas com sucesso!",
      });
    } catch (error) {
      console.error('Error saving shopping settings:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as configurações.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof ShoppingSettings, value: string | number) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Carregando configurações...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <ShoppingCart className="h-6 w-6 text-primary" />
        <h3 className="text-lg font-semibold">Configurações de Compras</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Payment Gateway Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Gateway de Pagamento (PayPal)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="paypal_client_id">Client ID do PayPal</Label>
                <Input
                  id="paypal_client_id"
                  value={settings.paypal_client_id}
                  onChange={(e) => handleInputChange('paypal_client_id', e.target.value)}
                  placeholder="AeA1QIZXiflr8..."
                />
              </div>
              <div>
                <Label htmlFor="paypal_client_secret">Client Secret do PayPal</Label>
                <Input
                  id="paypal_client_secret"
                  type="password"
                  value={settings.paypal_client_secret}
                  onChange={(e) => handleInputChange('paypal_client_secret', e.target.value)}
                  placeholder="EGnHDxD_qRPdaLdZz..."
                />
              </div>
            </div>

            <div>
              <Label htmlFor="paypal_environment">Ambiente PayPal</Label>
              <select
                id="paypal_environment"
                value={settings.paypal_environment}
                onChange={(e) => handleInputChange('paypal_environment', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="sandbox">Sandbox (Teste)</option>
                <option value="live">Live (Produção)</option>
              </select>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="payment_success_url">URL de Sucesso</Label>
                <Input
                  id="payment_success_url"
                  value={settings.payment_success_url}
                  onChange={(e) => handleInputChange('payment_success_url', e.target.value)}
                  placeholder="https://meusite.com/pagamento/sucesso"
                />
              </div>
              <div>
                <Label htmlFor="payment_cancel_url">URL de Cancelamento</Label>
                <Input
                  id="payment_cancel_url"
                  value={settings.payment_cancel_url}
                  onChange={(e) => handleInputChange('payment_cancel_url', e.target.value)}
                  placeholder="https://meusite.com/pagamento/cancelado"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="webhook_url">URL do Webhook</Label>
              <Input
                id="webhook_url"
                value={settings.webhook_url}
                onChange={(e) => handleInputChange('webhook_url', e.target.value)}
                placeholder="https://meusite.com/api/webhook/stripe"
              />
              <p className="text-xs text-muted-foreground mt-1">
                URL para receber notificações de pagamento do PayPal
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Pricing Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Configurações de Preços
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="currency">Moeda</Label>
                <Input
                  id="currency"
                  value={settings.currency}
                  onChange={(e) => handleInputChange('currency', e.target.value)}
                  placeholder="BRL"
                />
              </div>
              <div>
                <Label htmlFor="tax_rate">Taxa de Imposto (%)</Label>
                <Input
                  id="tax_rate"
                  type="number"
                  step="0.01"
                  value={settings.tax_rate}
                  onChange={(e) => handleInputChange('tax_rate', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="shipping_cost">Custo de Envio (R$)</Label>
                <Input
                  id="shipping_cost"
                  type="number"
                  step="0.01"
                  value={settings.shipping_cost}
                  onChange={(e) => handleInputChange('shipping_cost', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="free_shipping_threshold">Frete Grátis a partir de (R$)</Label>
                <Input
                  id="free_shipping_threshold"
                  type="number"
                  step="0.01"
                  value={settings.free_shipping_threshold}
                  onChange={(e) => handleInputChange('free_shipping_threshold', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Legal Pages */}
        <Card>
          <CardHeader>
            <CardTitle>Páginas Legais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="terms_url">URL dos Termos de Uso</Label>
                <Input
                  id="terms_url"
                  value={settings.terms_url}
                  onChange={(e) => handleInputChange('terms_url', e.target.value)}
                  placeholder="https://meusite.com/termos"
                />
              </div>
              <div>
                <Label htmlFor="privacy_url">URL da Política de Privacidade</Label>
                <Input
                  id="privacy_url"
                  value={settings.privacy_url}
                  onChange={(e) => handleInputChange('privacy_url', e.target.value)}
                  placeholder="https://meusite.com/privacidade"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="return_policy_url">URL da Política de Devolução</Label>
                <Input
                  id="return_policy_url"
                  value={settings.return_policy_url}
                  onChange={(e) => handleInputChange('return_policy_url', e.target.value)}
                  placeholder="https://meusite.com/devolucoes"
                />
              </div>
              <div>
                <Label htmlFor="contact_email">Email de Contato</Label>
                <Input
                  id="contact_email"
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) => handleInputChange('contact_email', e.target.value)}
                  placeholder="contato@astralwave.com"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting} className="flex items-center gap-2">
            <Save className="h-4 w-4" />
            {isSubmitting ? 'Salvando...' : 'Salvar Configurações'}
          </Button>
        </div>
      </form>
    </div>
  );
};