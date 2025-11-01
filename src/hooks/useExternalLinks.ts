import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ExternalLink {
  id: string;
  link_type: 'store' | 'radio' | 'playlist';
  name: string;
  url: string;
  is_active: boolean;
}

export const useExternalLinks = () => {
  const [links, setLinks] = useState<Record<string, ExternalLink | null>>({
    store: null,
    radio: null,
    playlist: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchExternalLinks();
  }, []);

  const fetchExternalLinks = async () => {
    try {
      const { data, error } = await supabase
        .from('external_links')
        .select('*')
        .eq('is_active', true);

      if (error) throw error;

      const linksMap: Record<string, ExternalLink | null> = {
        store: null,
        radio: null,
        playlist: null,
      };

      if (data) {
        data.forEach((link) => {
          linksMap[link.link_type] = link as ExternalLink;
        });
      }

      setLinks(linksMap);
    } catch (error) {
      console.error('Error fetching external links:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return { links, isLoading, refetch: fetchExternalLinks };
};