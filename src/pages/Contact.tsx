import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Instagram, Facebook, Youtube, Music, Upload, Music2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const Contact = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    whatsapp: '',
    instagram_url: '',
    spotify_url: '',
    youtube_url: '',
  });
  
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.email.trim() || !formData.subject.trim()) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      let audioFileUrl = null;

      // Upload audio file if selected
      if (audioFile) {
        const fileExt = audioFile.name.split('.').pop();
        if (fileExt?.toLowerCase() !== 'wav') {
          toast({
            title: "Erro",
            description: "Só aceitamos arquivos .wav",
            variant: "destructive",
          });
          setIsSubmitting(false);
          return;
        }

        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `demos/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('audio')
          .upload(filePath, audioFile);

        if (uploadError) {
          throw uploadError;
        }

        const { data } = supabase.storage
          .from('audio')
          .getPublicUrl(filePath);

        audioFileUrl = data.publicUrl;
      }

      // Save to demos table
      const { error } = await supabase
        .from('demos')
        .insert({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim() || null,
          whatsapp: formData.whatsapp.trim() || null,
          instagram_url: formData.instagram_url.trim() || null,
          spotify_url: formData.spotify_url.trim() || null,
          youtube_url: formData.youtube_url.trim() || null,
          audio_file_url: audioFileUrl,
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Mensagem enviada com sucesso!",
      });

      // Reset form
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        whatsapp: '',
        instagram_url: '',
        spotify_url: '',
        youtube_url: '',
      });
      setAudioFile(null);

    } catch (error) {
      console.error('Error submitting contact form:', error);
      toast({
        title: "Erro",
        description: "Não foi possível enviar a mensagem. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="absolute top-4 right-4 z-10">
        <LanguageSwitcher />
      </div>
      
      <div className="grid lg:grid-cols-2 min-h-screen">
        {/* Left Side - Brand */}
        <div className="bg-background flex items-center justify-center p-8 lg:p-16">
          <div className="text-center lg:text-left max-w-md">
            <h1 className="text-6xl lg:text-8xl font-bold mb-8 text-glow leading-tight">
              ASTRAL
            </h1>
            <h2 className="text-6xl lg:text-8xl font-bold mb-4 text-glow leading-tight">
              WAVE
            </h2>
            <h3 className="text-3xl lg:text-4xl font-bold mb-4">
              RECORDS
            </h3>
            
            {/* Social Links */}
            <div className="flex justify-center lg:justify-start space-x-4 mt-12">
              <Button variant="ghost" size="sm" className="p-3">
                <Instagram className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="sm" className="p-3">
                <Facebook className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="sm" className="p-3">
                <Music className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="sm" className="p-3">
                <Youtube className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="sm" className="p-3">
                <Music2 className="h-6 w-6" />
              </Button>
            </div>
          </div>
        </div>

        {/* Right Side - Contact Form */}
        <div className="bg-card border-l border-border flex items-center justify-center p-8 lg:p-16">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold mb-4">{t('contact.title')}</h2>
              
              <div className="mb-6">
                <h3 className="text-sm font-semibold mb-2 text-muted-foreground">
                  {t('contact.emailUs')}
                </h3>
                <a 
                  href="mailto:info@astralwave.com"
                  className="text-foreground hover:text-primary transition-colors underline"
                >
                  info@astralwave.com
                </a>
              </div>

              <div className="flex items-center justify-center space-x-4 mb-8">
                <img 
                  src="/lovable-uploads/be586159-54cf-460b-9c1b-ed80b1093449.png" 
                  alt="ASTRAL WAVE" 
                  className="h-12 w-12" 
                />
                <div>
                  <h3 className="font-semibold mb-1">{t('contact.wantToSend')}</h3>
                  <p className="text-sm text-muted-foreground">{t('contact.demoSubmit')}</p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">{t('contact.name')} *</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>

              <div>
                <Label htmlFor="email">{t('contact.email')} *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>

              <div>
                <Label htmlFor="subject">{t('contact.subject')} *</Label>
                <Input
                  id="subject"
                  type="text"
                  value={formData.subject}
                  onChange={(e) => handleInputChange('subject', e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>

              <div>
                <Label htmlFor="whatsapp">{t('contact.whatsapp')}</Label>
                <Input
                  id="whatsapp"
                  type="tel"
                  placeholder={t('contact.whatsappPlaceholder')}
                  value={formData.whatsapp}
                  onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <Label htmlFor="instagram">{t('contact.instagram')}</Label>
                <Input
                  id="instagram"
                  type="url"
                  placeholder={t('contact.instagramPlaceholder')}
                  value={formData.instagram_url}
                  onChange={(e) => handleInputChange('instagram_url', e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Os links devem começar com https://
                </p>
              </div>

              <div>
                <Label htmlFor="spotify">{t('contact.spotify')}</Label>
                <Input
                  id="spotify"
                  type="url"
                  placeholder={t('contact.spotifyPlaceholder')}
                  value={formData.spotify_url}
                  onChange={(e) => handleInputChange('spotify_url', e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Os links devem começar com https://
                </p>
              </div>

              <div>
                <Label htmlFor="youtube">{t('contact.youtube')}</Label>
                <Input
                  id="youtube"
                  type="url"
                  placeholder={t('contact.youtubePlaceholder')}
                  value={formData.youtube_url}
                  onChange={(e) => handleInputChange('youtube_url', e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Os links devem começar com https://
                </p>
              </div>

              <div>
                <Label htmlFor="audioFile">{t('contact.audioFile')}</Label>
                <div className="space-y-2">
                  <Input
                    id="audioFile"
                    type="file"
                    accept=".wav"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setAudioFile(file);
                      }
                    }}
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  {audioFile && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Upload className="h-4 w-4" />
                      {audioFile.name}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {t('contact.audioFileNote')}
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="message">{t('contact.message')}</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full btn-primary" 
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Enviando...' : t('contact.send')}
              </Button>
            </form>

            {/* Back to Home */}
            <div className="mt-8 text-center">
              <Button
                variant="link"
                onClick={() => navigate('/')}
                className="text-muted-foreground hover:text-foreground"
              >
                ← {t('contact.backHome')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;