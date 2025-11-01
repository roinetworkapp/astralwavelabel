import { useCallback } from 'react';
import { toast } from 'sonner';

interface ShareData {
  title?: string;
  text?: string;
  url?: string;
}

export const useShare = () => {
  const share = useCallback(async (data: ShareData) => {
    const shareData = {
      title: data.title || document.title,
      text: data.text || 'Confira este conteúdo incrível!',
      url: data.url || window.location.href,
    };

    try {
      // Check if Web Share API is supported
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      // Fallback: Copy URL to clipboard
      await navigator.clipboard.writeText(shareData.url);
      toast.success('Link copiado para a área de transferência!');
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
      
      // Final fallback: Create a temporary input and copy
      const textArea = document.createElement('textarea');
      textArea.value = shareData.url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      toast.success('Link copiado para a área de transferência!');
    }
  }, []);

  return { share };
};