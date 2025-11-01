import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Users, Shield, Music, Download, Edit, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Search } from 'lucide-react';

interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  download_access: boolean;
  allowed_track_ids: string[];
}

interface Track {
  id: string;
  title: string;
  artists: { name: string };
}

export const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [trackSearchTerm, setTrackSearchTerm] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    loadUsers();
    loadTracks();
  }, []);

  const loadUsers = async () => {
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*, user_id');
      
      if (profilesError) throw profilesError;

      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*');
      
      if (rolesError) throw rolesError;

      const combinedUsers = profiles?.map(profile => {
        const userRole = userRoles?.find(role => role.user_id === profile.user_id);
        
        return {
          id: profile.user_id,
          email: (profile as any).email || `usuário-${profile.user_id.slice(0, 8)}`,
          full_name: profile.full_name || 'Nome não definido',
          role: userRole?.role || 'user',
          download_access: userRole?.download_access || false,
          allowed_track_ids: userRole?.allowed_track_ids || [],
        };
      }) || [];

      setUsers(combinedUsers);
    } catch (error) {
      console.error('Error loading users:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os usuários.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadTracks = async () => {
    try {
      const { data, error } = await supabase
        .from('tracks')
        .select(`
          id,
          title,
          artists:artist_id(name)
        `)
        .order('title');

      if (error) throw error;
      setTracks(data || []);
    } catch (error) {
      console.error('Error loading tracks:', error);
    }
  };

  const updateUserRole = async (userId: string, newRole: 'admin' | 'user') => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .update({ role: newRole })
        .eq('user_id', userId);

      if (error) throw error;

      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ));

      toast({
        title: "Sucesso",
        description: "Função do usuário atualizada com sucesso!",
      });
    } catch (error) {
      console.error('Error updating user role:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a função do usuário.",
        variant: "destructive",
      });
    }
  };

  const updateDownloadAccess = async (userId: string, hasAccess: boolean) => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .update({ download_access: hasAccess })
        .eq('user_id', userId);

      if (error) throw error;

      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, download_access: hasAccess } : user
      ));

      toast({
        title: "Sucesso",
        description: "Acesso a downloads atualizado!",
      });
    } catch (error) {
      console.error('Error updating download access:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o acesso a downloads.",
        variant: "destructive",
      });
    }
  };

  const updateAllowedTracks = async (userId: string, trackIds: string[]) => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .update({ allowed_track_ids: trackIds })
        .eq('user_id', userId);

      if (error) throw error;

      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, allowed_track_ids: trackIds } : user
      ));

      toast({
        title: "Sucesso",
        description: "Músicas permitidas atualizadas!",
      });
    } catch (error) {
      console.error('Error updating allowed tracks:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar as músicas permitidas.",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setIsDialogOpen(true);
  };

  const handleTrackToggle = (trackId: string, isSelected: boolean) => {
    if (!selectedUser) return;

    const newAllowedTracks = isSelected
      ? [...selectedUser.allowed_track_ids, trackId]
      : selectedUser.allowed_track_ids.filter(id => id !== trackId);

    setSelectedUser({
      ...selectedUser,
      allowed_track_ids: newAllowedTracks
    });
  };

  const saveUserChanges = async () => {
    if (!selectedUser) return;

    await updateAllowedTracks(selectedUser.id, selectedUser.allowed_track_ids);
    setIsDialogOpen(false);
    setSelectedUser(null);
  };

  const deleteUser = async (userId: string) => {
    try {
      // Call the edge function to delete the user completely
      const { data, error } = await supabase.functions.invoke('delete-user', {
        body: { userId }
      });

      if (error) {
        throw error;
      }

      if (!data.success) {
        throw new Error(data.error || 'Failed to delete user');
      }

      // Remove from state
      setUsers(prev => prev.filter(user => user.id !== userId));

      toast({
        title: "Sucesso",
        description: "Usuário excluído completamente do sistema!",
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o usuário. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const filteredUsers = users.filter(user => 
    user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredTracks = tracks.filter(track =>
    track.title.toLowerCase().includes(trackSearchTerm.toLowerCase()) ||
    track.artists?.name?.toLowerCase().includes(trackSearchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Carregando usuários...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Users className="h-6 w-6 text-primary" />
        <h3 className="text-lg font-semibold">Gerenciar Usuários</h3>
      </div>

      {/* Search Input */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar usuários por nome ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid gap-4">
        {filteredUsers.map((user) => (
          <Card key={user.id}>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold">{user.full_name}</h4>
                    <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                      {user.role === 'admin' ? 'Admin' : 'Usuário'}
                    </Badge>
                    {user.download_access && (
                      <Badge variant="outline" className="text-green-600">
                        <Download className="h-3 w-3 mr-1" />
                        Download
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  {user.allowed_track_ids.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {user.allowed_track_ids.length} música(s) permitida(s)
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex items-center space-x-2">
                    <Label htmlFor={`role-${user.id}`} className="text-sm">Função:</Label>
                    <Select 
                      value={user.role} 
                      onValueChange={(value) => updateUserRole(user.id, value as 'admin' | 'user')}
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">Usuário</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>


                  <Dialog open={isDialogOpen && selectedUser?.id === user.id} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(user)}
                      >
                        <Music className="h-4 w-4 mr-1" />
                        Músicas
                      </Button>
                    </DialogTrigger>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Excluir
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja excluir o usuário <strong>{user.full_name}</strong>? 
                          Esta ação não pode ser desfeita e removerá permanentemente todos os dados do usuário.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => deleteUser(user.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Music className="h-5 w-5" />
                          Músicas Permitidas - {user.full_name}
                        </DialogTitle>
                      </DialogHeader>
                      
                        <div className="space-y-4">
                         <p className="text-sm text-muted-foreground">
                           Selecione as músicas que este usuário pode baixar:
                         </p>
                         
                         {/* Track Search */}
                         <div className="relative">
                           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                           <Input
                             placeholder="Buscar músicas..."
                             value={trackSearchTerm}
                             onChange={(e) => setTrackSearchTerm(e.target.value)}
                             className="pl-10"
                           />
                         </div>
                         
                         <div className="grid gap-2 max-h-60 overflow-y-auto">
                           {filteredTracks.map((track) => (
                            <div key={track.id} className="flex items-center space-x-2 p-2 border rounded">
                              <input
                                type="checkbox"
                                id={`track-${track.id}`}
                                checked={selectedUser?.allowed_track_ids.includes(track.id) || false}
                                onChange={(e) => handleTrackToggle(track.id, e.target.checked)}
                                className="rounded"
                              />
                              <Label htmlFor={`track-${track.id}`} className="flex-1 cursor-pointer">
                                <div>
                                  <div className="font-medium">{track.title}</div>
                                  <div className="text-sm text-muted-foreground">
                                    {track.artists?.name || 'Artista desconhecido'}
                                  </div>
                                </div>
                              </Label>
                            </div>
                          ))}
                        </div>
                        
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                            Cancelar
                          </Button>
                          <Button onClick={saveUserChanges}>
                            Salvar
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-8">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            {searchTerm ? 'Nenhum usuário encontrado com esse termo.' : 'Nenhum usuário encontrado.'}
          </p>
        </div>
      )}
    </div>
  );
};