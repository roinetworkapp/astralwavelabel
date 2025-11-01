import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Music } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface PreSaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  preSaveUrl: string;
  trackTitle: string;
  artistName: string;
}

export const PreSaveModal = ({ 
  isOpen, 
  onClose, 
  preSaveUrl, 
  trackTitle, 
  artistName 
}: PreSaveModalProps) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !email.trim()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Save to user_registrations table
      const { error } = await supabase
        .from('user_registrations')
        .insert({
          email: email.trim(),
          full_name: name.trim(),
          registration_type: 'presave',
          source_page: window.location.pathname,
          user_agent: navigator.userAgent,
          ip_address: null // IP will be captured by backend if needed
        });

      if (error) {
        console.error('Error saving registration:', error);
      }

      // Redirect to external pre-save URL
      setTimeout(() => {
        window.open(preSaveUrl, '_blank', 'noopener,noreferrer');
        onClose();
        setName('');
        setEmail('');
        setIsSubmitting(false);
      }, 500);
    } catch (error) {
      console.error('Error:', error);
      // Continue with redirect even if registration fails
      setTimeout(() => {
        window.open(preSaveUrl, '_blank', 'noopener,noreferrer');
        onClose();
        setName('');
        setEmail('');
        setIsSubmitting(false);
      }, 500);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Music className="h-5 w-5 text-primary" />
            Pré-Save {trackTitle}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">
              Por <span className="font-medium">{artistName}</span>
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Preencha seus dados para fazer o pré-save desta música no Spotify
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                type="text"
                placeholder="Seu nome completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || !name.trim() || !email.trim()}
                className="flex-1"
              >
                {isSubmitting ? 'Redirecionando...' : 'Pré-Save Now'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};