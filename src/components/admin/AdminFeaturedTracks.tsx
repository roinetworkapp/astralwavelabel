import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Star } from 'lucide-react';

interface Track {
  id: string;
  title: string;
  artist_id: string | null;
  cover_url: string | null;
  artists?: {
    name: string;
  };
}

interface FeaturedTrack {
  id: string;
  track_id: string;
  badge_type: 'release' | 'hit' | 'pre-save';
  pre_save_url: string | null;
  is_active: boolean;
  tracks?: Track;
}

export const AdminFeaturedTracks = () => {
  const [featuredTracks, setFeaturedTracks] = useState<FeaturedTrack[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingFeatured, setEditingFeatured] = useState<FeaturedTrack | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    track_id: '',
    badge_type: 'release' as 'release' | 'hit' | 'pre-save',
    pre_save_url: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch featured tracks
      const { data: featuredData, error: featuredError } = await supabase
        .from('featured_tracks')
        .select(`
          *,
          tracks (
            id,
            title,
            cover_url,
            artist_id,
            artists (name)
          )
        `)
        .order('created_at', { ascending: false });

      if (featuredError) throw featuredError;

      // Fetch all tracks for selection
      const { data: tracksData, error: tracksError } = await supabase
        .from('tracks')
        .select(`
          id,
          title,
          cover_url,
          artist_id,
          artists (name)
        `)
        .order('title');

      if (tracksError) throw tracksError;

      setFeaturedTracks((featuredData || []) as FeaturedTrack[]);
      setTracks(tracksData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados.",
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
      if (editingFeatured) {
        // Update existing featured track
        const { error } = await supabase
          .from('featured_tracks')
          .update({
            track_id: formData.track_id,
            badge_type: formData.badge_type,
            pre_save_url: formData.pre_save_url || null,
            is_active: true, // When editing, make it active
          })
          .eq('id', editingFeatured.id);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Música de destaque atualizada com sucesso!",
        });
      } else {
        // Create new featured track
        const { error } = await supabase
          .from('featured_tracks')
          .insert({
            track_id: formData.track_id,
            badge_type: formData.badge_type,
            pre_save_url: formData.pre_save_url || null,
            is_active: true,
          });

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Música de destaque criada com sucesso!",
        });
      }

      resetForm();
      fetchData();
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error saving featured track:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar a música de destaque.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (featured: FeaturedTrack) => {
    setEditingFeatured(featured);
    setFormData({
      track_id: featured.track_id,
      badge_type: featured.badge_type,
      pre_save_url: featured.pre_save_url || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (featuredId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta música de destaque?')) return;

    try {
      const { error } = await supabase
        .from('featured_tracks')
        .delete()
        .eq('id', featuredId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Música de destaque excluída com sucesso!",
      });

      fetchData();
    } catch (error) {
      console.error('Error deleting featured track:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a música de destaque.",
        variant: "destructive",
      });
    }
  };

  const handleActivate = async (featuredId: string) => {
    try {
      const { error } = await supabase
        .from('featured_tracks')
        .update({ is_active: true })
        .eq('id', featuredId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Música de destaque ativada com sucesso!",
      });

      fetchData();
    } catch (error) {
      console.error('Error activating featured track:', error);
      toast({
        title: "Erro",
        description: "Não foi possível ativar a música de destaque.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      track_id: '',
      badge_type: 'release',
      pre_save_url: '',
    });
    setEditingFeatured(null);
  };

  const handleNewFeatured = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'release':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'hit':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'pre-save':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getBadgeText = (type: string) => {
    switch (type) {
      case 'release':
        return 'LATEST RELEASE';
      case 'hit':
        return 'HIT';
      case 'pre-save':
        return 'PRÉ-SAVE';
      default:
        return type.toUpperCase();
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Carregando músicas de destaque...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Música de Destaque ({featuredTracks.length})</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewFeatured} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nova Música de Destaque
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingFeatured ? 'Editar Música de Destaque' : 'Nova Música de Destaque'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="track_id">Música</Label>
                <Select
                  value={formData.track_id}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, track_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma música" />
                  </SelectTrigger>
                  <SelectContent>
                    {tracks.map((track) => (
                      <SelectItem key={track.id} value={track.id}>
                        {track.title} {track.artists?.name && `- ${track.artists.name}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="badge_type">Tipo de Badge</Label>
                <Select
                  value={formData.badge_type}
                  onValueChange={(value: 'release' | 'hit' | 'pre-save') => 
                    setFormData(prev => ({ ...prev, badge_type: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="release">Latest Release (Vermelho)</SelectItem>
                    <SelectItem value="hit">Hit (Azul)</SelectItem>
                    <SelectItem value="pre-save">Pré-Save (Verde)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {formData.badge_type === 'pre-save' && (
                <div>
                  <Label htmlFor="pre_save_url">Link do Pré-Save do Spotify</Label>
                  <Input
                    id="pre_save_url"
                    value={formData.pre_save_url}
                    onChange={(e) => setFormData(prev => ({ ...prev, pre_save_url: e.target.value }))}
                    placeholder="https://distrokid.com/hyperfollow/..."
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Link para o pré-save no Spotify (será usado no botão "PRÉ-SAVE NOW")
                  </p>
                </div>
              )}
              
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

      <div className="grid gap-4">
        {featuredTracks.map((featured) => (
          <Card key={featured.id} className={`music-card ${featured.is_active ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-4">
                {featured.tracks?.cover_url && (
                  <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden">
                    <img 
                      src={featured.tracks.cover_url} 
                      alt={featured.tracks.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <CardTitle className="text-lg">{featured.tracks?.title}</CardTitle>
                  {featured.tracks?.artists?.name && (
                    <p className="text-sm text-muted-foreground">{featured.tracks.artists.name}</p>
                  )}
                  <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium border mt-2 ${getBadgeColor(featured.badge_type)}`}>
                    {getBadgeText(featured.badge_type)}
                  </div>
                </div>
                {featured.is_active && (
                  <div className="text-primary">
                    <Star className="h-5 w-5 fill-current" />
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {featured.badge_type === 'pre-save' && featured.pre_save_url && (
                <p className="text-xs text-muted-foreground mb-3">
                  Pré-save: {featured.pre_save_url}
                </p>
              )}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEdit(featured)}
                  className="flex items-center gap-1"
                >
                  <Edit className="h-3 w-3" />
                  Editar
                </Button>
                {!featured.is_active && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleActivate(featured.id)}
                    className="flex items-center gap-1 text-primary hover:text-primary"
                  >
                    <Star className="h-3 w-3" />
                    Ativar
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(featured.id)}
                  className="flex items-center gap-1 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                  Excluir
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {featuredTracks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Nenhuma música de destaque encontrada.</p>
          <p className="text-sm text-muted-foreground mt-2">
            Clique em "Nova Música de Destaque" para adicionar a primeira.
          </p>
        </div>
      )}
    </div>
  );
};