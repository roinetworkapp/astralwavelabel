import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AdminArtists } from '@/components/admin/AdminArtists';
import { AdminTracks } from '@/components/admin/AdminTracks';
import { AdminFeaturedTracks } from '@/components/admin/AdminFeaturedTracks';
import { AdminLinks } from '@/components/admin/AdminLinks';
import AdminRegistrations from '@/components/admin/AdminRegistrations';
import AdminDemos from '@/components/admin/AdminDemos';
import AdminEmailMarketing from '@/components/admin/AdminEmailMarketing';
import { AdminShoppingSettings } from '@/components/admin/AdminShoppingSettings';
import { AdminSocialAuthSettings } from '@/components/admin/AdminSocialAuthSettings';
import { AdminUsers } from '@/components/admin/AdminUsers';
import { Settings, Music, Users, Shield, Star, ExternalLink, FileText, Mail, ShoppingCart, LogIn, UserCog } from 'lucide-react';

const Admin = () => {
  const { user, isAdmin, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      navigate('/');
    }
  }, [user, isAdmin, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        onLoginClick={() => {}}
        onCartClick={() => {}}
        cartItemCount={0}
      />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold">Painel Administrativo</h1>
          </div>
          <p className="text-muted-foreground">
            Gerencie artistas, músicas e conteúdo do Astral Wave Records
          </p>
        </div>

        <Tabs defaultValue="artists" className="w-full">
          <TabsList className="w-full h-auto flex-wrap md:grid md:grid-cols-10 md:max-w-7xl lg:max-w-full gap-1">
            <TabsTrigger value="artists" className="flex items-center gap-2 text-xs sm:text-sm min-w-fit px-2 py-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Artistas</span>
            </TabsTrigger>
            <TabsTrigger value="tracks" className="flex items-center gap-2 text-xs sm:text-sm min-w-fit px-2 py-2">
              <Music className="h-4 w-4" />
              <span className="hidden sm:inline">Músicas</span>
            </TabsTrigger>
            <TabsTrigger value="featured" className="flex items-center gap-2 text-xs sm:text-sm min-w-fit px-2 py-2">
              <Star className="h-4 w-4" />
              <span className="hidden sm:inline">Destaque</span>
            </TabsTrigger>
            <TabsTrigger value="links" className="flex items-center gap-2 text-xs sm:text-sm min-w-fit px-2 py-2">
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">Links</span>
            </TabsTrigger>
            <TabsTrigger value="registrations" className="flex items-center gap-2 text-xs sm:text-sm min-w-fit px-2 py-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Cadastros</span>
            </TabsTrigger>
            <TabsTrigger value="demos" className="flex items-center gap-2 text-xs sm:text-sm min-w-fit px-2 py-2">
              <Music className="h-4 w-4" />
              <span className="hidden sm:inline">Demos</span>
            </TabsTrigger>
            <TabsTrigger value="email-marketing" className="flex items-center gap-2 text-xs sm:text-sm min-w-fit px-2 py-2">
              <Mail className="h-4 w-4" />
              <span className="hidden sm:inline">Email Marketing</span>
            </TabsTrigger>
            <TabsTrigger value="shopping" className="flex items-center gap-2 text-xs sm:text-sm min-w-fit px-2 py-2">
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Compras</span>
            </TabsTrigger>
            <TabsTrigger value="social-auth" className="flex items-center gap-2 text-xs sm:text-sm min-w-fit px-2 py-2">
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">Login Social</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2 text-xs sm:text-sm min-w-fit px-2 py-2">
              <UserCog className="h-4 w-4" />
              <span className="hidden sm:inline">Usuários</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="artists" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Artistas</CardTitle>
                <CardDescription>
                  Adicione, edite ou remova artistas do catálogo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminArtists />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tracks" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Músicas</CardTitle>
                <CardDescription>
                  Adicione, edite ou remova músicas do catálogo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminTracks />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="featured" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Música de Destaque</CardTitle>
                <CardDescription>
                  Configure a música que aparece no topo da página principal
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminFeaturedTracks />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="links" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Links Externos</CardTitle>
                <CardDescription>
                  Configure os links para os botões Loja, Rádio e Playlist
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminLinks />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="registrations" className="mt-6">
            <AdminRegistrations />
          </TabsContent>

          <TabsContent value="demos" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Demos</CardTitle>
                <CardDescription>
                  Visualize e gerencie as demos enviadas pelo formulário de contato
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminDemos />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="email-marketing" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Email Marketing</CardTitle>
                <CardDescription>
                  Envie campanhas de email para os usuários cadastrados
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminEmailMarketing />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shopping" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Configurações de Compras</CardTitle>
                <CardDescription>
                  Configure o gateway de pagamento, carrinho e checkout
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminShoppingSettings />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social-auth" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Configurações de Login Social</CardTitle>
                <CardDescription>
                  Configure provedores de autenticação social (Google, Facebook, etc.)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminSocialAuthSettings />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Usuários</CardTitle>
                <CardDescription>
                  Gerencie funções de usuários, acesso a downloads e permissões
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AdminUsers />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      
      <Footer />
    </div>
  );
};

export default Admin;