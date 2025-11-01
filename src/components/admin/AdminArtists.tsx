import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Upload, Image, Eye, ExternalLink } from 'lucide-react';
import { slugify } from '@/lib/slugify';

interface Artist {
  id: string;
  name: string;
  bio: string | null;
  image_url: string | null;
  social_links: any;
  spotify_embed: string | null;
  presskit_url: string | null;
}

export const AdminArtists = () => {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingArtist, setEditingArtist] = useState<Artist | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    image_url: '',
    cover_header_url: '',
    spotify_embed: '',
    youtube_embed: '',
    presskit_url: '',
    contact_booking: '',
    booker_whatsapp: '',
    management_email: '',
    astral_contact_email: '',
    instagram_url: '',
    youtube_url: '',
    soundcloud_url: '',
    spotify_url: '',
    tiktok_url: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCoverFile, setSelectedCoverFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchArtists();
  }, []);

  const fetchArtists = async () => {
    try {
      const { data, error } = await supabase
        .from('artists')
        .select('*')
        .order('name');

      if (error) throw error;
      setArtists(data || []);
    } catch (error) {
      console.error('Error fetching artists:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os artistas.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `artists/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('covers')
      .upload(filePath, file);

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from('covers')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let imageUrl = formData.image_url;
      let coverHeaderUrl = formData.cover_header_url;

      // Upload new image if selected
      if (selectedFile) {
        setIsUploading(true);
        imageUrl = await uploadImage(selectedFile);
        setIsUploading(false);
      }

      // Upload new cover header if selected
      if (selectedCoverFile) {
        setIsUploading(true);
        coverHeaderUrl = await uploadImage(selectedCoverFile);
        setIsUploading(false);
      }

      if (editingArtist) {
        // Update existing artist
        const { error } = await supabase
          .from('artists')
          .update({
            name: formData.name,
            bio: formData.bio,
            image_url: imageUrl,
            cover_header_url: coverHeaderUrl,
            spotify_embed: formData.spotify_embed,
            youtube_embed: formData.youtube_embed,
            presskit_url: formData.presskit_url,
            contact_booking: formData.contact_booking,
            booker_whatsapp: formData.booker_whatsapp,
            management_email: formData.management_email,
            astral_contact_email: formData.astral_contact_email,
            instagram_url: formData.instagram_url,
            youtube_url: formData.youtube_url,
            soundcloud_url: formData.soundcloud_url,
            spotify_url: formData.spotify_url,
            tiktok_url: formData.tiktok_url,
          })
          .eq('id', editingArtist.id);

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Artista atualizado com sucesso!",
        });
      } else {
        // Create new artist
        const { error } = await supabase
          .from('artists')
          .insert({
            name: formData.name,
            bio: formData.bio,
            image_url: imageUrl,
            cover_header_url: coverHeaderUrl,
            spotify_embed: formData.spotify_embed,
            youtube_embed: formData.youtube_embed,
            presskit_url: formData.presskit_url,
            contact_booking: formData.contact_booking,
            booker_whatsapp: formData.booker_whatsapp,
            management_email: formData.management_email,
            astral_contact_email: formData.astral_contact_email,
            instagram_url: formData.instagram_url,
            youtube_url: formData.youtube_url,
            soundcloud_url: formData.soundcloud_url,
            spotify_url: formData.spotify_url,
            tiktok_url: formData.tiktok_url,
          });

        if (error) throw error;

        toast({
          title: "Sucesso",
          description: "Artista criado com sucesso!",
        });
      }

      resetForm();
      fetchArtists();
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error saving artist:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar o artista.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  const handleEdit = (artist: Artist) => {
    setEditingArtist(artist);
    setFormData({
      name: artist.name,
      bio: artist.bio || '',
      image_url: artist.image_url || '',
      cover_header_url: (artist as any).cover_header_url || '',
      spotify_embed: artist.spotify_embed || '',
      youtube_embed: (artist as any).youtube_embed || '',
      presskit_url: artist.presskit_url || '',
      contact_booking: (artist as any).contact_booking || '',
      booker_whatsapp: (artist as any).booker_whatsapp || '',
      management_email: (artist as any).management_email || '',
      astral_contact_email: (artist as any).astral_contact_email || '',
      instagram_url: (artist as any).instagram_url || '',
      youtube_url: (artist as any).youtube_url || '',
      soundcloud_url: (artist as any).soundcloud_url || '',
      spotify_url: (artist as any).spotify_url || '',
      tiktok_url: (artist as any).tiktok_url || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (artistId: string) => {
    if (!confirm('Tem certeza que deseja excluir este artista?')) return;

    try {
      const { error } = await supabase
        .from('artists')
        .delete()
        .eq('id', artistId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Artista excluído com sucesso!",
      });

      fetchArtists();
    } catch (error) {
      console.error('Error deleting artist:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o artista.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      bio: '',
      image_url: '',
      cover_header_url: '',
      spotify_embed: '',
      youtube_embed: '',
      presskit_url: '',
      contact_booking: '',
      booker_whatsapp: '',
      management_email: '',
      astral_contact_email: '',
      instagram_url: '',
      youtube_url: '',
      soundcloud_url: '',
      spotify_url: '',
      tiktok_url: '',
    });
    setSelectedFile(null);
    setSelectedCoverFile(null);
    setEditingArtist(null);
  };

  const handleNewArtist = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Carregando artistas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Artistas ({artists.length})</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewArtist} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Novo Artista
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>
                {editingArtist ? 'Editar Artista' : 'Novo Artista'}
              </DialogTitle>
            </DialogHeader>
            <div className="max-h-[70vh] overflow-y-auto pr-6 -mr-6">
              <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nome do Artista</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="bio">Biografia</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="image">Imagem do Artista (Avatar)</Label>
                <div className="space-y-2">
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setSelectedFile(file);
                      }
                    }}
                  />
                  {selectedFile && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Image className="h-4 w-4" />
                      {selectedFile.name}
                    </div>
                  )}
                  {formData.image_url && !selectedFile && (
                    <div className="mt-2">
                      <img 
                        src={formData.image_url} 
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded-md"
                      />
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <Label htmlFor="cover_header">Imagem de Capa (Header do Perfil)</Label>
                <div className="space-y-2">
                  <Input
                    id="cover_header"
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
                  {formData.cover_header_url && !selectedCoverFile && (
                    <div className="mt-2">
                      <img 
                        src={formData.cover_header_url} 
                        alt="Cover Preview"
                        className="w-32 h-20 object-cover rounded-md"
                      />
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Imagem panorâmica que aparecerá como header na página do artista
                  </p>
                </div>
              </div>
              
              <div>
                <Label htmlFor="spotify_embed">Embed do Spotify</Label>
                <Textarea
                  id="spotify_embed"
                  value={formData.spotify_embed}
                  onChange={(e) => setFormData(prev => ({ ...prev, spotify_embed: e.target.value }))}
                  placeholder="Cole aqui o código embed do Spotify (iframe ou link)"
                  rows={3}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Este embed aparecerá na página do artista logo abaixo da biografia
                </p>
              </div>
              
              <div>
                <Label htmlFor="youtube_embed">Embed do YouTube</Label>
                <Textarea
                  id="youtube_embed"
                  value={formData.youtube_embed}
                  onChange={(e) => setFormData(prev => ({ ...prev, youtube_embed: e.target.value }))}
                  placeholder="Cole aqui o código embed do YouTube (iframe ou link)"
                  rows={3}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Este embed aparecerá na página do artista logo abaixo do Spotify
                </p>
              </div>
              
              <div>
                <Label htmlFor="presskit_url">Link do Presskit</Label>
                <Input
                  id="presskit_url"
                  value={formData.presskit_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, presskit_url: e.target.value }))}
                  placeholder="https://exemplo.com/presskit.pdf"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Link para download do presskit que aparecerá na página do artista
                </p>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold text-sm">Informações de Contato</h4>
                
                <div>
                  <Label htmlFor="contact_booking">Email de Booking</Label>
                  <Input
                    id="contact_booking"
                    value={formData.contact_booking}
                    onChange={(e) => setFormData(prev => ({ ...prev, contact_booking: e.target.value }))}
                    placeholder="booking@welvrave.com"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Email que aparecerá na seção de booking
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="booker_whatsapp">WhatsApp do Booker</Label>
                  <Input
                    id="booker_whatsapp"
                    value={formData.booker_whatsapp}
                    onChange={(e) => setFormData(prev => ({ ...prev, booker_whatsapp: e.target.value }))}
                    placeholder="https://wa.me/5511999999999"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Link do WhatsApp que será usado no botão "Contratar"
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="management_email">Email de Management</Label>
                  <Input
                    id="management_email"
                    value={formData.management_email}
                    onChange={(e) => setFormData(prev => ({ ...prev, management_email: e.target.value }))}
                    placeholder="mgmt@welvrave.com"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Email que aparecerá na seção de management
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="astral_contact_email">Email de Contato - Astral Wave Records</Label>
                  <Input
                    id="astral_contact_email"
                    value={formData.astral_contact_email}
                    onChange={(e) => setFormData(prev => ({ ...prev, astral_contact_email: e.target.value }))}
                    placeholder="contato@astralwave.com"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Email de contato da Astral Wave Records
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold text-sm">Redes Sociais</h4>
                
                <div>
                  <Label htmlFor="instagram_url">Instagram</Label>
                  <Input
                    id="instagram_url"
                    value={formData.instagram_url}
                    onChange={(e) => setFormData(prev => ({ ...prev, instagram_url: e.target.value }))}
                    placeholder="https://instagram.com/artista"
                  />
                </div>
                
                <div>
                  <Label htmlFor="youtube_url">YouTube</Label>
                  <Input
                    id="youtube_url"
                    value={formData.youtube_url}
                    onChange={(e) => setFormData(prev => ({ ...prev, youtube_url: e.target.value }))}
                    placeholder="https://youtube.com/artista"
                  />
                </div>
                
                <div>
                  <Label htmlFor="soundcloud_url">SoundCloud</Label>
                  <Input
                    id="soundcloud_url"
                    value={formData.soundcloud_url}
                    onChange={(e) => setFormData(prev => ({ ...prev, soundcloud_url: e.target.value }))}
                    placeholder="https://soundcloud.com/artista"
                  />
                </div>
                
                <div>
                  <Label htmlFor="spotify_url">Spotify</Label>
                  <Input
                    id="spotify_url"
                    value={formData.spotify_url}
                    onChange={(e) => setFormData(prev => ({ ...prev, spotify_url: e.target.value }))}
                    placeholder="https://open.spotify.com/artist/artista"
                  />
                </div>
                
                <div>
                  <Label htmlFor="tiktok_url">TikTok</Label>
                  <Input
                    id="tiktok_url"
                    value={formData.tiktok_url}
                    onChange={(e) => setFormData(prev => ({ ...prev, tiktok_url: e.target.value }))}
                    placeholder="https://tiktok.com/@artista"
                  />
                </div>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={isSubmitting || isUploading} className="flex-1">
                  {isUploading ? (
                    <>
                      <Upload className="h-4 w-4 mr-2 animate-spin" />
                      Enviando imagem...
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
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {artists.map((artist) => (
          <Card key={artist.id} className="music-card">
            <CardHeader className="pb-3">
              {artist.image_url && (
                <div className="w-full h-32 bg-muted rounded-lg overflow-hidden mb-3">
                  <img 
                    src={artist.image_url} 
                    alt={artist.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardTitle className="text-lg">{artist.name}</CardTitle>
            </CardHeader>
            <CardContent>
              {artist.bio && (
                <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                  {artist.bio}
                </p>
              )}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="default"
                  asChild
                  className="flex items-center gap-1"
                >
                  <a 
                    href={`/artists/${slugify(artist.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Eye className="h-3 w-3" />
                    Ver
                  </a>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEdit(artist)}
                  className="flex items-center gap-1"
                >
                  <Edit className="h-3 w-3" />
                  Editar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(artist.id)}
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

      {artists.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Nenhum artista encontrado.</p>
          <p className="text-sm text-muted-foreground mt-2">
            Clique em "Novo Artista" para adicionar o primeiro artista.
          </p>
        </div>
      )}
    </div>
  );
};