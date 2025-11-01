import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, RefreshCw, Trash2, Filter } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';

interface Registration {
  id: string;
  email: string;
  full_name: string | null;
  registration_type: string;
  source_page: string | null;
  created_at: string;
}

export default function AdminRegistrations() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_registrations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRegistrations(data || []);
      setFilteredRegistrations(data || []);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilter = (filterType: string) => {
    setFilter(filterType);
    if (filterType === 'all') {
      setFilteredRegistrations(registrations);
    } else {
      setFilteredRegistrations(registrations.filter(reg => reg.registration_type === filterType));
    }
  };

  const exportToCSV = () => {
    const dataToExport = filter === 'all' ? registrations : filteredRegistrations;
    const headers = ['Email', 'Nome', 'Tipo', 'Página', 'Data'];
    const csvContent = [
      headers.join(','),
      ...dataToExport.map(reg => [
        reg.email,
        reg.full_name || '',
        reg.registration_type,
        reg.source_page || '',
        new Date(reg.created_at).toLocaleDateString('pt-BR')
      ].map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `cadastros_${filter}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (registrationId: string) => {
    if (!confirm('Tem certeza que deseja excluir este cadastro?')) return;

    try {
      const { error } = await supabase
        .from('user_registrations')
        .delete()
        .eq('id', registrationId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Cadastro excluído com sucesso!",
      });

      fetchRegistrations();
    } catch (error) {
      console.error('Error deleting registration:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o cadastro.",
        variant: "destructive",
      });
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'newsletter': return 'bg-blue-500';
      case 'popup': return 'bg-purple-500';
      case 'presave': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'newsletter': return 'Newsletter';
      case 'popup': return 'Popup';
      case 'presave': return 'Pré-save';
      default: return type;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{t('admin.registrations')}</CardTitle>
          <div className="flex space-x-2">
            <Select value={filter} onValueChange={applyFilter}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="newsletter">Newsletter</SelectItem>
              <SelectItem value="presave">Pré-save</SelectItem>
              <SelectItem value="popup">Popup</SelectItem>
            </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={fetchRegistrations} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
            <Button size="sm" onClick={exportToCSV} disabled={filteredRegistrations.length === 0}>
              <Download className="h-4 w-4 mr-2" />
              {t('admin.exportCsv')}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando cadastros...</p>
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Nenhum cadastro encontrado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin.email')}</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>{t('admin.registrationType')}</TableHead>
                  <TableHead>{t('admin.source')}</TableHead>
                  <TableHead>{t('admin.date')}</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRegistrations.map((registration) => (
                  <TableRow key={registration.id}>
                    <TableCell className="font-medium">{registration.email}</TableCell>
                    <TableCell>{registration.full_name || '-'}</TableCell>
                    <TableCell>
                      <Badge className={getTypeColor(registration.registration_type)}>
                        {getTypeText(registration.registration_type)}
                      </Badge>
                    </TableCell>
                    <TableCell>{registration.source_page || '-'}</TableCell>
                    <TableCell>{new Date(registration.created_at).toLocaleDateString('pt-BR')}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(registration.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}