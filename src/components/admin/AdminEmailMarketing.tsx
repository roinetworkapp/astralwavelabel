import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface EmailMarketingSettings {
  id: string;
  webhook_url: string | null;
}

export default function AdminEmailMarketing() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<EmailMarketingSettings | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const [emailContent, setEmailContent] = useState({
    subject: '',
    message: '',
    header_image: '',
  });
  const [isSending, setIsSending] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    webhook_url: '',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('email_marketing_settings')
        .select('*')
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      if (data) {
        setSettings(data);
        setSettingsForm({
          webhook_url: data.webhook_url || '',
        });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      const { error } = await supabase
        .from('email_marketing_settings')
        .update(settingsForm)
        .eq('id', settings?.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Configurações salvas com sucesso!",
      });

      setIsSettingsOpen(false);
      fetchSettings();
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as configurações.",
        variant: "destructive",
      });
    }
  };

  const sendEmailCampaign = async () => {
    if (!emailContent.subject.trim() || !emailContent.message.trim()) {
      toast({
        title: "Erro",
        description: "Preencha o assunto e a mensagem do email.",
        variant: "destructive",
      });
      return;
    }

    if (!settings?.webhook_url) {
      toast({
        title: "Erro",
        description: "Configure o webhook antes de enviar emails.",
        variant: "destructive",
      });
      return;
    }

    setIsSending(true);

    try {
      // Get recipients based on filter
      let query = supabase.from('user_registrations').select('email, full_name');
      
      if (filter !== 'all') {
        query = query.eq('registration_type', filter);
      }

      const { data: recipients, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      if (!recipients || recipients.length === 0) {
        toast({
          title: "Aviso",
          description: "Nenhum destinatário encontrado para o filtro selecionado.",
          variant: "destructive",
        });
        return;
      }

      // Send to webhook
      const response = await fetch(settings.webhook_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filter,
          subject: emailContent.subject,
          message: emailContent.message,
          header_image: emailContent.header_image,
          recipients,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error('Webhook request failed');
      }

      toast({
        title: "Sucesso",
        description: `Email marketing enviado para ${recipients.length} destinatários!`,
      });

      setEmailContent({ subject: '', message: '', header_image: '' });
    } catch (error) {
      console.error('Error sending email campaign:', error);
      toast({
        title: "Erro",
        description: "Não foi possível enviar o email marketing.",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const getFilterText = (filterValue: string) => {
    switch (filterValue) {
      case 'all': return 'Todos';
      case 'newsletter': return 'Newsletter';
      case 'presave': return 'Pré-save';
      case 'popup': return 'Popup';
      default: return filterValue;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Email Marketing</CardTitle>
          <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Configurações
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Configurações de Email Marketing</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="webhook_url">Webhook URL</Label>
                  <Input
                    id="webhook_url"
                    value={settingsForm.webhook_url}
                    onChange={(e) => setSettingsForm(prev => ({ ...prev, webhook_url: e.target.value }))}
                    placeholder="https://exemplo.com/webhook/email-marketing"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    URL que será chamada quando o email marketing for enviado
                  </p>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button onClick={saveSettings} className="flex-1">
                    Salvar
                  </Button>
                  <Button variant="outline" onClick={() => setIsSettingsOpen(false)} className="flex-1">
                    Cancelar
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="filter">Filtro de Destinatários</Label>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger id="filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="newsletter">Newsletter</SelectItem>
              <SelectItem value="presave">Pré-save</SelectItem>
              <SelectItem value="popup">Popup</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground mt-1">
            Selecione para quais tipos de cadastro enviar o email
          </p>
        </div>

        <div>
          <Label htmlFor="header_image">Imagem de Cabeçalho</Label>
          <Input
            id="header_image"
            value={emailContent.header_image}
            onChange={(e) => setEmailContent(prev => ({ ...prev, header_image: e.target.value }))}
            placeholder="URL da imagem de cabeçalho"
          />
          <p className="text-xs text-muted-foreground mt-1">
            URL da imagem que aparecerá no topo do email
          </p>
        </div>

        <div>
          <Label htmlFor="subject">Assunto do Email</Label>
          <Input
            id="subject"
            value={emailContent.subject}
            onChange={(e) => setEmailContent(prev => ({ ...prev, subject: e.target.value }))}
            placeholder="Digite o assunto do email"
          />
        </div>

        <div>
          <Label htmlFor="message">Mensagem</Label>
          <Textarea
            id="message"
            value={emailContent.message}
            onChange={(e) => setEmailContent(prev => ({ ...prev, message: e.target.value }))}
            placeholder="Digite a mensagem do email marketing (HTML suportado)"
            rows={6}
          />
          <p className="text-xs text-muted-foreground mt-1">
            Você pode usar HTML para formatação: &lt;b&gt;negrito&lt;/b&gt;, &lt;i&gt;itálico&lt;/i&gt;, &lt;br&gt;quebra de linha
          </p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            Enviando para: <span className="font-medium">{getFilterText(filter)}</span>
          </div>
          <Button 
            onClick={sendEmailCampaign} 
            disabled={isSending || !settings?.webhook_url}
            className="flex items-center gap-2"
          >
            <Mail className="h-4 w-4" />
            {isSending ? 'Enviando...' : 'Enviar Disparos'}
          </Button>
        </div>

        {!settings?.webhook_url && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
            <strong>Atenção:</strong> Configure o webhook nas configurações para poder enviar emails.
          </div>
        )}
      </CardContent>
    </Card>
  );
}