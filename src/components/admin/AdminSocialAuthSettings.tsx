import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Save, Shield, Chrome, Facebook, Twitter, Linkedin, Github } from 'lucide-react';

interface SocialAuthSettings {
  google_enabled: boolean;
  google_client_id: string;
  google_client_secret: string;
  facebook_enabled: boolean;
  facebook_app_id: string;
  facebook_app_secret: string;
  twitter_enabled: boolean;
  twitter_client_id: string;
  twitter_client_secret: string;
  linkedin_enabled: boolean;
  linkedin_client_id: string;
  linkedin_client_secret: string;
  github_enabled: boolean;
  github_client_id: string;
  github_client_secret: string;
}

export const AdminSocialAuthSettings = () => {
  const [settings, setSettings] = useState<SocialAuthSettings>({
    google_enabled: false,
    google_client_id: '',
    google_client_secret: '',
    facebook_enabled: false,
    facebook_app_id: '',
    facebook_app_secret: '',
    twitter_enabled: false,
    twitter_client_id: '',
    twitter_client_secret: '',
    linkedin_enabled: false,
    linkedin_client_id: '',
    linkedin_client_secret: '',
    github_enabled: false,
    github_client_id: '',
    github_client_secret: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('social_auth_settings')
        .select('*')
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setSettings({
          google_enabled: data.google_enabled || false,
          google_client_id: data.google_client_id || '',
          google_client_secret: data.google_client_secret || '',
          facebook_enabled: data.facebook_enabled || false,
          facebook_app_id: data.facebook_app_id || '',
          facebook_app_secret: data.facebook_app_secret || '',
          twitter_enabled: data.twitter_enabled || false,
          twitter_client_id: data.twitter_client_id || '',
          twitter_client_secret: data.twitter_client_secret || '',
          linkedin_enabled: data.linkedin_enabled || false,
          linkedin_client_id: data.linkedin_client_id || '',
          linkedin_client_secret: data.linkedin_client_secret || '',
          github_enabled: data.github_enabled || false,
          github_client_id: data.github_client_id || '',
          github_client_secret: data.github_client_secret || '',
        });
      }
    } catch (error) {
      console.error('Error loading social auth settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('social_auth_settings')
        .upsert(settings, {
          onConflict: 'id',
          ignoreDuplicates: false
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Configurações de login social salvas com sucesso!",
      });
    } catch (error) {
      console.error('Error saving social auth settings:', error);
      toast({
        title: "Erro",
        description: "Não foi possível salvar as configurações.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof SocialAuthSettings, value: string | boolean) => {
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
        <Shield className="h-6 w-6 text-primary" />
        <h3 className="text-lg font-semibold">Configurações de Login Social</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Google Auth */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Chrome className="h-5 w-5" />
              Google OAuth
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="google_enabled"
                checked={settings.google_enabled}
                onCheckedChange={(checked) => handleInputChange('google_enabled', checked)}
              />
              <Label htmlFor="google_enabled">Habilitar login com Google</Label>
            </div>
            
            {settings.google_enabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="google_client_id">Google Client ID</Label>
                  <Input
                    id="google_client_id"
                    value={settings.google_client_id}
                    onChange={(e) => handleInputChange('google_client_id', e.target.value)}
                    placeholder="123456789-abcdefg.apps.googleusercontent.com"
                  />
                </div>
                <div>
                  <Label htmlFor="google_client_secret">Google Client Secret</Label>
                  <Input
                    id="google_client_secret"
                    type="password"
                    value={settings.google_client_secret}
                    onChange={(e) => handleInputChange('google_client_secret', e.target.value)}
                    placeholder="GOCSPX-..."
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Facebook Auth */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Facebook className="h-5 w-5" />
              Facebook OAuth
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="facebook_enabled"
                checked={settings.facebook_enabled}
                onCheckedChange={(checked) => handleInputChange('facebook_enabled', checked)}
              />
              <Label htmlFor="facebook_enabled">Habilitar login com Facebook</Label>
            </div>
            
            {settings.facebook_enabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="facebook_app_id">Facebook App ID</Label>
                  <Input
                    id="facebook_app_id"
                    value={settings.facebook_app_id}
                    onChange={(e) => handleInputChange('facebook_app_id', e.target.value)}
                    placeholder="123456789012345"
                  />
                </div>
                <div>
                  <Label htmlFor="facebook_app_secret">Facebook App Secret</Label>
                  <Input
                    id="facebook_app_secret"
                    type="password"
                    value={settings.facebook_app_secret}
                    onChange={(e) => handleInputChange('facebook_app_secret', e.target.value)}
                    placeholder="abcdef123456..."
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Twitter Auth */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Twitter className="h-5 w-5" />
              Twitter OAuth
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="twitter_enabled"
                checked={settings.twitter_enabled}
                onCheckedChange={(checked) => handleInputChange('twitter_enabled', checked)}
              />
              <Label htmlFor="twitter_enabled">Habilitar login com Twitter</Label>
            </div>
            
            {settings.twitter_enabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="twitter_client_id">Twitter Client ID</Label>
                  <Input
                    id="twitter_client_id"
                    value={settings.twitter_client_id}
                    onChange={(e) => handleInputChange('twitter_client_id', e.target.value)}
                    placeholder="VjRXaExaVnR..."
                  />
                </div>
                <div>
                  <Label htmlFor="twitter_client_secret">Twitter Client Secret</Label>
                  <Input
                    id="twitter_client_secret"
                    type="password"
                    value={settings.twitter_client_secret}
                    onChange={(e) => handleInputChange('twitter_client_secret', e.target.value)}
                    placeholder="abc123def456..."
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* LinkedIn Auth */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Linkedin className="h-5 w-5" />
              LinkedIn OAuth
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="linkedin_enabled"
                checked={settings.linkedin_enabled}
                onCheckedChange={(checked) => handleInputChange('linkedin_enabled', checked)}
              />
              <Label htmlFor="linkedin_enabled">Habilitar login com LinkedIn</Label>
            </div>
            
            {settings.linkedin_enabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="linkedin_client_id">LinkedIn Client ID</Label>
                  <Input
                    id="linkedin_client_id"
                    value={settings.linkedin_client_id}
                    onChange={(e) => handleInputChange('linkedin_client_id', e.target.value)}
                    placeholder="123456789"
                  />
                </div>
                <div>
                  <Label htmlFor="linkedin_client_secret">LinkedIn Client Secret</Label>
                  <Input
                    id="linkedin_client_secret"
                    type="password"
                    value={settings.linkedin_client_secret}
                    onChange={(e) => handleInputChange('linkedin_client_secret', e.target.value)}
                    placeholder="abcdefghij..."
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* GitHub Auth */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Github className="h-5 w-5" />
              GitHub OAuth
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="github_enabled"
                checked={settings.github_enabled}
                onCheckedChange={(checked) => handleInputChange('github_enabled', checked)}
              />
              <Label htmlFor="github_enabled">Habilitar login com GitHub</Label>
            </div>
            
            {settings.github_enabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="github_client_id">GitHub Client ID</Label>
                  <Input
                    id="github_client_id"
                    value={settings.github_client_id}
                    onChange={(e) => handleInputChange('github_client_id', e.target.value)}
                    placeholder="Iv1.123456789abcdef0"
                  />
                </div>
                <div>
                  <Label htmlFor="github_client_secret">GitHub Client Secret</Label>
                  <Input
                    id="github_client_secret"
                    type="password"
                    value={settings.github_client_secret}
                    onChange={(e) => handleInputChange('github_client_secret', e.target.value)}
                    placeholder="abcdefghij123456789..."
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="bg-muted/50 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">Instruções de Configuração</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• <strong>Google:</strong> Configure no Google Cloud Console e adicione URLs de redirecionamento</li>
            <li>• <strong>Facebook:</strong> Configure no Facebook Developers e adicione domínios válidos</li>
            <li>• <strong>Twitter:</strong> Configure no Twitter Developer Portal</li>
            <li>• <strong>LinkedIn:</strong> Configure no LinkedIn Developer Network</li>
            <li>• <strong>GitHub:</strong> Configure nas configurações de aplicativos OAuth do GitHub</li>
          </ul>
        </div>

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