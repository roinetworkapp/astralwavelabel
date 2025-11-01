import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Download, RefreshCw, Check, X, Settings, ExternalLink, Eye, Instagram, Facebook, Youtube, Music2, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Demo {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string | null;
  whatsapp: string | null;
  instagram_url: string | null;
  spotify_url: string | null;
  youtube_url: string | null;
  audio_file_url: string | null;
  status: string;
  created_at: string;
}

interface DemoSettings {
  id: string;
  accept_webhook_url: string | null;
  reject_webhook_url: string | null;
  new_demo_webhook_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  spotify_url: string | null;
  youtube_url: string | null;
  soundcloud_url: string | null;
}

export default function AdminDemos() {
  const { toast } = useToast();
  const [demos, setDemos] = useState<Demo[]>([]);
  const [filteredDemos, setFilteredDemos] = useState<Demo[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [settings, setSettings] = useState<DemoSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<Demo | null>(null);
  const [settingsForm, setSettingsForm] = useState({
    accept_webhook_url: '',
    reject_webhook_url: '',
    new_demo_webhook_url: '',
    instagram_url: '',
    facebook_url: '',
    spotify_url: '',
    youtube_url: '',
    soundcloud_url: '',
  });

  useEffect(() => {
    fetchDemos();
    fetchSettings();
  }, []);

  const fetchDemos = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('demos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDemos(data || []);
      setFilteredDemos(data || []);
    } catch (error) {
      console.error('Error fetching demos:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as demos.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('demo_settings')
        .select('*')
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      if (data) {
        setSettings(data);
        setSettingsForm({
          accept_webhook_url: data.accept_webhook_url || '',
          reject_webhook_url: data.reject_webhook_url || '',
          new_demo_webhook_url: data.new_demo_webhook_url || '',
          instagram_url: data.instagram_url || '',
          facebook_url: data.facebook_url || '',
          spotify_url: data.spotify_url || '',
          youtube_url: data.youtube_url || '',
          soundcloud_url: data.soundcloud_url || '',
        });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleStatusChange = async (demoId: string, status: 'accepted' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('demos')
        .update({ status })
        .eq('id', demoId);

      if (error) throw error;

      // Trigger webhook
      const webhookUrl = status === 'accepted' 
        ? settings?.accept_webhook_url 
        : settings?.reject_webhook_url;

      if (webhookUrl) {
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              demo_id: demoId,
              status,
              timestamp: new Date().toISOString(),
            }),
          });
        } catch (webhookError) {
          console.error('Webhook error:', webhookError);
        }
      }

      toast({
        title: "Sucesso",
        description: `Demo ${status === 'accepted' ? 'aceita' : 'recusada'} com sucesso!`,
      });

      fetchDemos();
    } catch (error) {
      console.error('Error updating demo status:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status da demo.",
        variant: "destructive",
      });
    }
  };

  const saveSettings = async () => {
    try {
      const { error } = await supabase
        .from('demo_settings')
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

  const handleDelete = async (demoId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta demo?')) return;

    try {
      const { error } = await supabase
        .from('demos')
        .delete()
        .eq('id', demoId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Demo excluída com sucesso!",
      });

      fetchDemos();
    } catch (error) {
      console.error('Error deleting demo:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a demo.",
        variant: "destructive",
      });
    }
  };

  const filterDemos = (status: string) => {
    setStatusFilter(status);
    if (status === 'all') {
      setFilteredDemos(demos);
    } else {
      setFilteredDemos(demos.filter(demo => demo.status === status));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'accepted': return 'bg-green-500';
      case 'rejected': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'accepted': return 'Aceita';
      case 'rejected': return 'Recusada';
      default: return status;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Demos</CardTitle>
          <div className="flex space-x-2">
            <div className="flex space-x-2 mr-4">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => filterDemos('all')}
              >
                Todas ({demos.length})
              </Button>
              <Button
                variant={statusFilter === 'pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => filterDemos('pending')}
              >
                Pendentes ({demos.filter(d => d.status === 'pending').length})
              </Button>
              <Button
                variant={statusFilter === 'accepted' ? 'default' : 'outline'}
                size="sm"
                onClick={() => filterDemos('accepted')}
              >
                Aceitas ({demos.filter(d => d.status === 'accepted').length})
              </Button>
              <Button
                variant={statusFilter === 'rejected' ? 'default' : 'outline'}
                size="sm"
                onClick={() => filterDemos('rejected')}
              >
                Recusadas ({demos.filter(d => d.status === 'rejected').length})
              </Button>
            </div>
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Configurações
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Configurações de Demos</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="new_demo_webhook">Webhook Nova Demo</Label>
                    <Input
                      id="new_demo_webhook"
                      value={settingsForm.new_demo_webhook_url}
                      onChange={(e) => setSettingsForm(prev => ({ ...prev, new_demo_webhook_url: e.target.value }))}
                      placeholder="https://exemplo.com/webhook/new-demo"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Será acionado quando uma nova demo for enviada
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="accept_webhook">Webhook de Aceite</Label>
                    <Input
                      id="accept_webhook"
                      value={settingsForm.accept_webhook_url}
                      onChange={(e) => setSettingsForm(prev => ({ ...prev, accept_webhook_url: e.target.value }))}
                      placeholder="https://exemplo.com/webhook/accept"
                    />
                  </div>
                  <div>
                    <Label htmlFor="reject_webhook">Webhook de Recusa</Label>
                    <Input
                      id="reject_webhook"
                      value={settingsForm.reject_webhook_url}
                      onChange={(e) => setSettingsForm(prev => ({ ...prev, reject_webhook_url: e.target.value }))}
                      placeholder="https://exemplo.com/webhook/reject"
                    />
                  </div>
                  
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-3">Redes Sociais (página /contact)</h4>
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="instagram">Instagram</Label>
                        <Input
                          id="instagram"
                          value={settingsForm.instagram_url}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, instagram_url: e.target.value }))}
                          placeholder="https://instagram.com/astralwave"
                        />
                      </div>
                      <div>
                        <Label htmlFor="facebook">Facebook</Label>
                        <Input
                          id="facebook"
                          value={settingsForm.facebook_url}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, facebook_url: e.target.value }))}
                          placeholder="https://facebook.com/astralwave"
                        />
                      </div>
                      <div>
                        <Label htmlFor="spotify">Spotify</Label>
                        <Input
                          id="spotify"
                          value={settingsForm.spotify_url}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, spotify_url: e.target.value }))}
                          placeholder="https://open.spotify.com/artist/astralwave"
                        />
                      </div>
                      <div>
                        <Label htmlFor="youtube">YouTube</Label>
                        <Input
                          id="youtube"
                          value={settingsForm.youtube_url}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, youtube_url: e.target.value }))}
                          placeholder="https://youtube.com/astralwave"
                        />
                      </div>
                      <div>
                        <Label htmlFor="soundcloud">SoundCloud</Label>
                        <Input
                          id="soundcloud"
                          value={settingsForm.soundcloud_url}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, soundcloud_url: e.target.value }))}
                          placeholder="https://soundcloud.com/astralwave"
                        />
                      </div>
                    </div>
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
            <Button variant="outline" size="sm" onClick={fetchDemos} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando demos...</p>
          </div>
        ) : filteredDemos.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              {statusFilter === 'all' 
                ? 'Nenhuma demo encontrada.' 
                : `Nenhuma demo ${statusFilter === 'pending' ? 'pendente' : statusFilter === 'accepted' ? 'aceita' : 'recusada'} encontrada.`
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Assunto</TableHead>
                  <TableHead>Áudio</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDemos.map((demo) => (
                  <TableRow key={demo.id}>
                    <TableCell className="font-medium">{demo.name}</TableCell>
                    <TableCell>{demo.email}</TableCell>
                    <TableCell>{demo.subject}</TableCell>
                    <TableCell>
                      {demo.audio_file_url ? (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={demo.audio_file_url} target="_blank" rel="noopener noreferrer">
                            <Download className="h-4 w-4" />
                          </a>
                        </Button>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(demo.status)}>
                        {getStatusText(demo.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(demo.created_at).toLocaleDateString('pt-BR')}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedDemo(demo);
                            setIsDetailsOpen(true);
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {demo.status === 'pending' && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleStatusChange(demo.id, 'accepted')}
                              className="text-green-600 hover:text-green-800"
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleStatusChange(demo.id, 'rejected')}
                              className="text-red-600 hover:text-red-800"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(demo.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Demo Details Modal */}
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detalhes da Demo</DialogTitle>
            </DialogHeader>
            {selectedDemo && (
              <div className="space-y-4">
                <div>
                  <Label className="font-medium">Nome:</Label>
                  <p className="text-sm">{selectedDemo.name}</p>
                </div>
                <div>
                  <Label className="font-medium">Email:</Label>
                  <p className="text-sm">{selectedDemo.email}</p>
                </div>
                <div>
                  <Label className="font-medium">Assunto:</Label>
                  <p className="text-sm">{selectedDemo.subject}</p>
                </div>
                {selectedDemo.whatsapp && (
                  <div>
                    <Label className="font-medium">WhatsApp:</Label>
                    <p className="text-sm">{selectedDemo.whatsapp}</p>
                  </div>
                )}
                {selectedDemo.message && (
                  <div>
                    <Label className="font-medium">Mensagem:</Label>
                    <p className="text-sm">{selectedDemo.message}</p>
                  </div>
                )}
                
                <div className="border-t pt-4">
                  <Label className="font-medium">Redes Sociais:</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedDemo.instagram_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={selectedDemo.instagram_url} target="_blank" rel="noopener noreferrer">
                          <Instagram className="h-4 w-4 mr-1" />
                          Instagram
                        </a>
                      </Button>
                    )}
                    {selectedDemo.spotify_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={selectedDemo.spotify_url} target="_blank" rel="noopener noreferrer">
                          <Music2 className="h-4 w-4 mr-1" />
                          Spotify
                        </a>
                      </Button>
                    )}
                    {selectedDemo.youtube_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={selectedDemo.youtube_url} target="_blank" rel="noopener noreferrer">
                          <Youtube className="h-4 w-4 mr-1" />
                          YouTube
                        </a>
                      </Button>
                    )}
                  </div>
                </div>

                {selectedDemo.audio_file_url && (
                  <div>
                    <Label className="font-medium">Arquivo de Áudio:</Label>
                    <Button variant="outline" size="sm" asChild className="ml-2">
                      <a href={selectedDemo.audio_file_url} target="_blank" rel="noopener noreferrer">
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </a>
                    </Button>
                  </div>
                )}

                <div>
                  <Label className="font-medium">Status:</Label>
                  <Badge className={`ml-2 ${getStatusColor(selectedDemo.status)}`}>
                    {getStatusText(selectedDemo.status)}
                  </Badge>
                </div>

                <div>
                  <Label className="font-medium">Data de Envio:</Label>
                  <p className="text-sm">{new Date(selectedDemo.created_at).toLocaleString('pt-BR')}</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}