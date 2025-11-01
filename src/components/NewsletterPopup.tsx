import { useState, useEffect } from 'react';
import { X, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import logo from '/lovable-uploads/0cf90769-0061-4775-8f8c-b78df783eb85.png';

interface NewsletterPopupProps {
  onClose: () => void;
}

export const NewsletterPopup = ({ onClose }: NewsletterPopupProps) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    // Check if user has already seen the popup
    const hasSeenPopup = localStorage.getItem('newsletter-popup-seen');
    
    if (!hasSeenPopup) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 5000); // Show after 5 seconds
      
      return () => clearTimeout(timer);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Save registration to database
      const { error } = await supabase
        .from('user_registrations')
        .insert({
          email,
          registration_type: 'popup',
          source_page: window.location.pathname,
          user_agent: navigator.userAgent,
          ip_address: null // Will be null for privacy, could be added server-side if needed
        });

      if (error) throw error;

      console.log('Newsletter popup subscription saved:', email);
      
      // Mark as seen and close
      localStorage.setItem('newsletter-popup-seen', 'true');
      handleClose();
    } catch (error) {
      console.error('Error saving newsletter subscription:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    localStorage.setItem('newsletter-popup-seen', 'true');
    setIsVisible(false);
    setTimeout(onClose, 300); // Wait for animation
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div 
        className={`bg-card border border-border rounded-2xl w-full max-w-md mx-4 overflow-hidden transform transition-all duration-300 ${
          isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* Header with close button */}
        <div className="relative p-6 pb-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            className="absolute top-4 right-4 h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 pt-2 text-center">
          {/* Logo */}
          <div className="flex justify-center mb-4">
            <img src={logo} alt="ASTRAL WAVE" className="h-12 w-auto object-contain" />
          </div>

          {/* Title and description */}
          <h2 className="text-2xl font-bold mb-2 text-glow">
            {t('newsletter.title')}
          </h2>
          <p className="text-muted-foreground mb-6">
            {t('newsletter.description')}
          </p>

          {/* Email form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder={t('newsletter.placeholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
              />
            </div>
            
            <Button
              type="submit"
              className="w-full btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? t('newsletter.subscribing') : t('newsletter.button')}
            </Button>
          </form>

          {/* Footer text */}
          <p className="text-xs text-muted-foreground mt-4">
            {t('newsletter.privacy')}
          </p>
        </div>

        {/* Gradient background accent */}
        <div className="h-2 bg-gradient-primary"></div>
      </div>
    </div>
  );
};