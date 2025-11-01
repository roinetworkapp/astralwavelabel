import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, ExternalLink, Store, Radio, Music } from 'lucide-react';

interface ExternalLink {
  id: string;
  link_type: 'store' | 'radio' | 'playlist';
  name: string;
  url: string;
  is_active: boolean;
}

export const AdminLinks = () => {
  const [links, setLinks] = useState<ExternalLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingLink, setEditingLink] = useState<ExternalLink | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    link_type: 'store' as 'store' | 'radio' | 'playlist',
    name: '',
    url: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const { data, error } = await supabase
        .from('external_links')
        .select('*')
        .order('link_type');

      if (error) throw error;
      setLinks((data || []) as ExternalLink[]);
    } catch (error) {
      console.error('Error fetching links:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os links.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingLink) {
        // Update existing link
        const { error } = await supabase
          .from('external_links')
          .update({
            name: formData.name,
            url: formData.url,
            is_active: true,
          })
          .eq('id', editingLink.id);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Link atualizado com sucesso!",
        });
      } else {
        // Create new link (first deactivate existing ones of the same type)
        await supabase
          .from('external_links')
          .update({ is_active: false })
          .eq('link_type', formData.link_type);

        const { error } = await supabase
          .from('external_links')
          .insert({
            link_type: formData.link_type,
            name: formData.name,
            url: formData.url,
            is_active: true,
          });

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Link criado com sucesso!",
        });
      }

      resetForm();
      fetchLinks();
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error saving link:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar o link.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (link: ExternalLink) => {
    setEditingLink(link);
    setFormData({
      link_type: link.link_type,
      name: link.name,
      url: link.url,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (linkId: string) => {
    if (!confirm('Tem certeza que deseja excluir este link?')) return;

    try {
      const { error } = await supabase
        .from('external_links')
        .delete()
        .eq('id', linkId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Link excluído com sucesso!",
      });

      fetchLinks();
    } catch (error) {
      console.error('Error deleting link:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o link.",
        variant: "destructive",
      });
    }
  };

  const handleActivate = async (linkId: string, linkType: string) => {
    try {
      // First deactivate all links of this type
      await supabase
        .from('external_links')
        .update({ is_active: false })
        .eq('link_type', linkType);

      // Then activate the selected one
      const { error } = await supabase
        .from('external_links')
        .update({ is_active: true })
        .eq('id', linkId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Link ativado com sucesso!",
      });

      fetchLinks();
    } catch (error) {
      console.error('Error activating link:', error);
      toast({
        title: "Erro",
        description: "Não foi possível ativar o link.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      link_type: 'store',
      name: '',
      url: '',
    });
    setEditingLink(null);
  };

  const handleNewLink = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'store':
        return Store;
      case 'radio':
        return Radio;
      case 'playlist':
        return Music;
      default:
        return ExternalLink;
    }
  };

  const getLinkTypeLabel = (type: string) => {
    switch (type) {
      case 'store':
        return 'Loja';
      case 'radio':
        return 'Rádio';
      case 'playlist':
        return 'Playlist';
      default:
        return type;
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Carregando links...</p>
      </div>
    );
  }

  const groupedLinks = links.reduce((acc, link) => {
    if (!acc[link.link_type]) {
      acc[link.link_type] = [];
    }
    acc[link.link_type].push(link);
    return acc;
  }, {} as Record<string, ExternalLink[]>);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Links Externos ({links.length})</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewLink} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Novo Link
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingLink ? 'Editar Link' : 'Novo Link'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="link_type">Tipo de Link</Label>
                <Select
                  value={formData.link_type}
                  onValueChange={(value: 'store' | 'radio' | 'playlist') => 
                    setFormData(prev => ({ ...prev, link_type: value }))
                  }
                  disabled={!!editingLink}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="store">Loja (Store Button)</SelectItem>
                    <SelectItem value="radio">Rádio (Radio Button)</SelectItem>
                    <SelectItem value="playlist">Playlist (Playlist Button)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="name">Nome do Link</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: Beatport Store"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="url">URL</Label>
                <Input
                  id="url"
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
                  placeholder="https://example.com"
                  required
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={isSubmitting} className="flex-1">
                  {isSubmitting ? 'Salvando...' : 'Salvar'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        {['store', 'radio', 'playlist'].map((type) => {
          const typeLinks = groupedLinks[type] || [];
          const Icon = getIcon(type);
          
          return (
            <div key={type}>
              <h4 className="text-md font-medium mb-3 flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {getLinkTypeLabel(type)} ({typeLinks.length})
              </h4>
              
              <div className="grid gap-3">
                {typeLinks.map((link) => (
                  <Card key={link.id} className={`${link.is_active ? 'ring-2 ring-primary' : ''}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="font-medium">{link.name}</h5>
                            {link.is_active && (
                              <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">
                                ATIVO
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{link.url}</p>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => window.open(link.url, '_blank')}
                            className="flex items-center gap-1"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(link)}
                            className="flex items-center gap-1"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          {!link.is_active && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleActivate(link.id, link.link_type)}
                              className="flex items-center gap-1 text-primary hover:text-primary"
                            >
                              Ativar
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(link.id)}
                            className="flex items-center gap-1 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {typeLinks.length === 0 && (
                  <Card>
                    <CardContent className="p-4 text-center text-muted-foreground">
                      Nenhum link configurado para {getLinkTypeLabel(type)}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};