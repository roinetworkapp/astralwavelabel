
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Youtube, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import astralWaveLogo from '/lovable-uploads/0cf90769-0061-4775-8f8c-b78df783eb85.png';

interface Artist {
  id: string;
  name: string;
}

interface DemoSettings {
  instagram_url: string | null;
  facebook_url: string | null;
  youtube_url: string | null;
  spotify_url: string | null;
  soundcloud_url: string | null;
}

export const Footer = () => {
  const navigate = useNavigate();
  const [artists, setArtists] = useState<Artist[]>([]);
  const [socialLinks, setSocialLinks] = useState<DemoSettings | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    fetchArtists();
    fetchSocialLinks();
  }, []);

  const fetchArtists = async () => {
    try {
      const { data, error } = await supabase
        .from('artists')
        .select('id, name')
        .order('name')
        .limit(4);

      if (error) throw error;
      setArtists(data || []);
    } catch (error) {
      console.error('Error fetching artists:', error);
    }
  };

  const fetchSocialLinks = async () => {
    try {
      const { data, error } = await supabase
        .from('demo_settings')
        .select('instagram_url, facebook_url, youtube_url, spotify_url, soundcloud_url')
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setSocialLinks(data);
    } catch (error) {
      console.error('Error fetching social links:', error);
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newsletterEmail || !/\S+@\S+\.\S+/.test(newsletterEmail)) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('user_registrations')
        .insert({
          email: newsletterEmail,
          registration_type: 'newsletter',
          source_page: window.location.pathname,
          user_agent: navigator.userAgent,
        });

      if (error) throw error;

      console.log('Newsletter subscription saved:', newsletterEmail);
      setNewsletterEmail('');
      
      // Show success message
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50';
      toast.textContent = 'Inscrição realizada com sucesso!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 3000);
      
    } catch (error) {
      console.error('Error saving newsletter subscription:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="bg-card border-t border-border">
      {/* Newsletter Section */}
      <div className="py-16 bg-gradient-primary">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <img 
                src="/lovable-uploads/9e8edb68-3155-45a4-9b42-8620999ede47.png" 
                alt="ASTRAL WAVE" 
                className="h-16 w-auto object-contain" 
              />
            </div>
          </div>
          <h3 className="text-2xl lg:text-3xl font-bold text-primary-foreground mb-4">
            {t('footer.newsletter.title')}
          </h3>
          <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto flex gap-2">
            <Input
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder={t('footer.newsletter.placeholder')}
              className="bg-background/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/60"
              disabled={isSubmitting}
            />
            <Button 
              type="submit" 
              className="bg-accent text-accent-foreground hover:bg-accent/90 px-8"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Enviando...' : t('footer.newsletter.button')}
            </Button>
          </form>
        </div>
      </div>

      {/* Main Footer */}
      <div className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand */}
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <img 
                  src={astralWaveLogo} 
                  alt="ASTRAL WAVE" 
                  className="h-12 w-auto object-contain" 
                />
                <div className="text-xl font-bold">ASTRAL WAVE</div>
              </div>
              <p className="text-muted-foreground mb-4">
                Electronic music label pushing the boundaries of sound and creativity.
              </p>
              <div className="flex space-x-4">
                {socialLinks?.instagram_url && (
                  <Button variant="ghost" size="sm" className="p-2" asChild>
                    <a href={socialLinks.instagram_url} target="_blank" rel="noopener noreferrer">
                      <Instagram className="h-5 w-5" />
                    </a>
                  </Button>
                )}
                {socialLinks?.facebook_url && (
                  <Button variant="ghost" size="sm" className="p-2" asChild>
                    <a href={socialLinks.facebook_url} target="_blank" rel="noopener noreferrer">
                      <Facebook className="h-5 w-5" />
                    </a>
                  </Button>
                )}
                {socialLinks?.youtube_url && (
                  <Button variant="ghost" size="sm" className="p-2" asChild>
                    <a href={socialLinks.youtube_url} target="_blank" rel="noopener noreferrer">
                      <Youtube className="h-5 w-5" />
                    </a>
                  </Button>
                )}
                {socialLinks?.spotify_url && (
                  <Button variant="ghost" size="sm" className="p-2" asChild>
                    <a href={socialLinks.spotify_url} target="_blank" rel="noopener noreferrer">
                      <Music className="h-5 w-5" />
                    </a>
                  </Button>
                )}
                {socialLinks?.soundcloud_url && (
                  <Button variant="ghost" size="sm" className="p-2" asChild>
                    <a href={socialLinks.soundcloud_url} target="_blank" rel="noopener noreferrer">
                      <Music className="h-5 w-5" />
                    </a>
                  </Button>
                )}
              </div>
            </div>

            {/* Music */}
            <div>
              <h4 className="font-semibold mb-4">{t('footer.music')}</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <button 
                    onClick={() => navigate('/')}
                    className="hover:text-foreground transition-colors text-left"
                  >
                    Latest Releases
                  </button>
                </li>
                <li><a href="#" className="hover:text-foreground transition-colors">Albums</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Singles</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Remixes</a></li>
              </ul>
            </div>

            {/* Artists */}
            <div>
              <h4 className="font-semibold mb-4">{t('footer.artists')}</h4>
              <ul className="space-y-2 text-muted-foreground">
                {artists.map((artist) => (
                  <li key={artist.id}>
                    <button 
                      onClick={() => navigate(`/artists/${artist.id}`)}
                      className="hover:text-foreground transition-colors text-left"
                    >
                      {artist.name}
                    </button>
                  </li>
                ))}
                <li>
                  <button 
                    onClick={() => navigate('/artists')}
                    className="hover:text-foreground transition-colors text-left font-medium"
                  >
                    Ver Todos os Artistas
                  </button>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="font-semibold mb-4">{t('footer.support')}</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <button 
                    onClick={() => navigate('/contact')}
                    className="hover:text-foreground transition-colors text-left"
                  >
                    Contact
                  </button>
                </li>
                <li><a href="#" className="hover:text-foreground transition-colors">Demo Submit</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Press Kit</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms & Privacy</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-12 pt-8 text-center text-muted-foreground">
            <p>{t('footer.copyright')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
