import { formatPrice } from '@/lib/formatPrice';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Music, Upload, Image } from 'lucide-react';

interface Track {
  id: string;
  title: string;
  artist_id: string;
  cover_url: string | null;
  audio_url: string | null;
  duration: number | null;
  price: number;
  genre: string | null;
  description: string | null;
  release_date: string | null;
  artists: { name: string };
}

interface Artist {
  id: string;
  name: string;
}

export const AdminTracks = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingTrack, setEditingTrack] = useState<Track | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    artist_id: '',
    cover_url: '',
    duration: '',
    price: '',
    genre: '',
    description: '',
    release_date: '',
    spotify_embed: '',
    youtube_embed: '',
    wav_file_url: '',
    track_type: 'release',
    pre_save_url: '',
  });
  const [selectedCoverFile, setSelectedCoverFile] = useState<File | null>(null);
  const [selectedWavFile, setSelectedWavFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchTracks();
    fetchArtists();
  }, []);

  const fetchTracks = async () => {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select(`
          *,
          artists (name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTracks(data || []);
    } catch (error) {
      console.error('Error fetching tracks:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as músicas.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchArtists = async () => {
    try {
      const { data, error } = await supabase
        .from('artists')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setArtists(data || []);
    } catch (error) {
      console.error('Error fetching artists:', error);
    }
  };

  const uploadFile = async (file: File, folder: string): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = fileName; // Just use the filename, not nested folders
    
    // Determine bucket based on folder type
    const bucket = folder === 'covers' ? 'covers' : folder === 'tracks' ? 'audio' : 'music-files';

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file);

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw new Error(`Erro no upload: ${uploadError.message}`);
    }

    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let coverUrl = formData.cover_url;
      let wavFileUrl = formData.wav_file_url;

      // Upload new cover if selected
      if (selectedCoverFile) {
        setIsUploading(true);
        coverUrl = await uploadFile(selectedCoverFile, 'covers');
        setIsUploading(false);
      }

      // Upload new WAV file if selected
      if (selectedWavFile) {
        setIsUploading(true);
        wavFileUrl = await uploadFile(selectedWavFile, 'audio');
        setIsUploading(false);
      }

      const trackData = {
        title: formData.title,
        artist_id: formData.artist_id,
        cover_url: coverUrl || null,
        duration: formData.duration ? parseInt(formData.duration) : null,
        price: formData.price ? parseFloat(formData.price) : 0,
        genre: formData.genre || null,
        description: formData.description || null,
        release_date: formData.release_date || null,
        spotify_embed: formData.spotify_embed || null,
        youtube_embed: formData.youtube_embed || null,
        wav_file_url: wavFileUrl || null,
        track_type: formData.track_type,
        pre_save_url: formData.pre_save_url || null,
      };

      if (editingTrack) {
        // Update existing track
        const { error } = await supabase
          .from('tracks')
          .update(trackData)
          .eq('id', editingTrack.id);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Música atualizada com sucesso!",
        });
      } else {
        // Create new track
        const { error } = await supabase
          .from('tracks')
          .insert(trackData);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Música criada com sucesso!",
        });
      }

      resetForm();
      fetchTracks();
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error saving track:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar a música.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  const handleEdit = (track: Track) => {
    setEditingTrack(track);
    setFormData({
      title: track.title,
      artist_id: track.artist_id,
      cover_url: track.cover_url || '',
      duration: track.duration?.toString() || '',
      price: track.price.toString(),
      genre: track.genre || '',
      description: track.description || '',
      release_date: track.release_date || '',
      spotify_embed: (track as any).spotify_embed || '',
      youtube_embed: (track as any).youtube_embed || '',
      wav_file_url: (track as any).wav_file_url || '',
      track_type: (track as any).track_type || 'release',
      pre_save_url: (track as any).pre_save_url || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (trackId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta música?')) return;

    try {
      const { error } = await supabase
        .from('tracks')
        .delete()
        .eq('id', trackId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Música excluída com sucesso!",
      });

      fetchTracks();
    } catch (error) {
      console.error('Error deleting track:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a música.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      artist_id: '',
      cover_url: '',
      duration: '',
      price: '',
      genre: '',
      description: '',
      release_date: '',
      spotify_embed: '',
      youtube_embed: '',
      wav_file_url: '',
      track_type: 'release',
      pre_save_url: '',
    });
    setSelectedCoverFile(null);
    setSelectedWavFile(null);
    setEditingTrack(null);
  };

  const handleNewTrack = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Carregando músicas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Músicas ({tracks.length})</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewTrack} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nova Música
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingTrack ? 'Editar Música' : 'Nova Música'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Título da Música</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="artist_id">Artista</Label>
                <Select value={formData.artist_id} onValueChange={(value) => setFormData(prev => ({ ...prev, artist_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um artista" />
                  </SelectTrigger>
                  <SelectContent>
                    {artists.map((artist) => (
                      <SelectItem key={artist.id} value={artist.id}>
                        {artist.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="genre">Gênero</Label>
                <Input
                  id="genre"
                  value={formData.genre}
                  onChange={(e) => setFormData(prev => ({ ...prev, genre: e.target.value }))}
                  placeholder="Ex: Psytrance, Progressive"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Preço (R$)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="duration">Duração (segundos)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="cover">Capa da Música</Label>
                <div className="space-y-2">
                  <Input
                    id="cover"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setSelectedCoverFile(file);
                      }
                    }}
                  />
                  {selectedCoverFile && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Image className="h-4 w-4" />
                      {selectedCoverFile.name}
                    </div>
                  )}
                  {formData.cover_url && !selectedCoverFile && (
                    <div className="mt-2">
                      <img 
                        src={formData.cover_url} 
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded-md"
                      />
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <Label htmlFor="spotify_embed">Embed do Spotify</Label>
                <Textarea
                  id="spotify_embed"
                  value={formData.spotify_embed}
                  onChange={(e) => setFormData(prev => ({ ...prev, spotify_embed: e.target.value }))}
                  placeholder="Cole aqui o código embed do Spotify (iframe)"
                  rows={3}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Este embed aparecerá na seção Spotify da página da música
                </p>
              </div>
              
              <div>
                <Label htmlFor="youtube_embed">Embed do YouTube</Label>
                <Textarea
                  id="youtube_embed"
                  value={formData.youtube_embed}
                  onChange={(e) => setFormData(prev => ({ ...prev, youtube_embed: e.target.value }))}
                  placeholder="Cole aqui o código embed do YouTube (iframe)"
                  rows={3}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Este embed aparecerá na seção Video da página da música
                </p>
              </div>
              
              <div>
                <Label htmlFor="release_date">Data de Lançamento</Label>
                <Input
                  id="release_date"
                  type="date"
                  value={formData.release_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, release_date: e.target.value }))}
                />
              </div>
              
              <div>
                <Label htmlFor="track_type">Tipo de Música</Label>
                <Select 
                  value={formData.track_type} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, track_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="release">Release (Lançamento)</SelectItem>
                    <SelectItem value="pre-save">Pré-Save</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.track_type === 'pre-save' && (
                <div>
                  <Label htmlFor="pre_save_url">Link do Pré-Save do Spotify</Label>
                  <Input
                    id="pre_save_url"
                    value={formData.pre_save_url}
                    onChange={(e) => setFormData(prev => ({ ...prev, pre_save_url: e.target.value }))}
                    placeholder="https://distrokid.com/hyperfollow/..."
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Link para onde os usuários serão redirecionados ao fazer o pré-save
                  </p>
                </div>
              )}
              
                <div>
                <Label htmlFor="wav_file">Arquivo WAV para Download</Label>
                <div className="space-y-2">
                  <Input
                    id="wav_file"
                    type="file"
                    accept=".wav,audio/wav"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setSelectedWavFile(file);
                      }
                    }}
                  />
                  {selectedWavFile && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Music className="h-4 w-4" />
                      {selectedWavFile.name}
                    </div>
                  )}
                  {formData.wav_file_url && !selectedWavFile && (
                    <div className="mt-2">
                      <p className="text-sm text-muted-foreground">
                        Arquivo WAV já enviado: <a href={formData.wav_file_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Ver arquivo</a>
                      </p>
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Este arquivo WAV será disponibilizado para download quando usuarios comprarem a música ou receberem acesso via painel administrativo
                </p>
              </div>
              
              <div>
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={isSubmitting || isUploading} className="flex-1">
                  {isUploading ? (
                    <>
                      <Upload className="h-4 w-4 mr-2 animate-spin" />
                      Enviando arquivos...
                    </>
                  ) : isSubmitting ? (
                    'Salvando...'
                  ) : (
                    'Salvar'
                  )}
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
        {tracks.map((track) => (
          <Card key={track.id} className="music-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                {track.cover_url ? (
                  <img 
                    src={track.cover_url} 
                    alt={track.title}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                    <Music className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold truncate">{track.title}</h4>
                  <p className="text-sm text-muted-foreground">{track.artists.name}</p>
                  <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                    {track.genre && <span>{track.genre}</span>}
                    <span>{formatPrice(track.price)}</span>
                    <span>{formatDuration(track.duration)}</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(track)}
                    className="flex items-center gap-1"
                  >
                    <Edit className="h-3 w-3" />
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(track.id)}
                    className="flex items-center gap-1 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                    Excluir
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {tracks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Nenhuma música encontrada.</p>
          <p className="text-sm text-muted-foreground mt-2">
            Clique em "Nova Música" para adicionar a primeira música.
          </p>
        </div>
      )}
    </div>
  );
};