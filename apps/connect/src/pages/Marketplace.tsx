import { Link } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Label } from '@afriglobal/ui/components/ui/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { cn, formatCurrency, formatRelativeTime } from '@afriglobal/ui/lib/utils';
import { Search, Filter, ChevronRight, Globe, Building2, DollarSign, Package, TrendingUp, Target, ExternalLink, Plus, Filter as FilterIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';

interface Listing {
  id: string;
  type: 'buy' | 'sell' | 'partnership' | 'investment' | 'service';
  title: string;
  description: string;
  sector: string;
  targetCountries: string[];
  volumeMin?: number;
  volumeMax?: number;
  volumeUnit: string;
  priceMin?: number;
  priceMax?: number;
  currency: string;
  urgency: 'low' | 'medium' | 'high';
  status: string;
  companyName: string;
  companyCountry: string;
  companyVerification: number;
  createdAt: string;
}

const typeLabels: Record<string, { label: string; color: string }> = {
  buy: { label: 'Procuro', color: 'destructive' },
  sell: { label: 'Ofereço', color: 'success' },
  partnership: { label: 'Parceria', color: 'primary' },
  investment: { label: 'Investimento', color: 'warning' },
  service: { label: 'Serviço', color: 'info' },
};

const urgencyLabels: Record<string, { label: string; color: string }> = {
  low: { label: 'Baixa', color: 'muted' },
  medium: { label: 'Média', color: 'warning' },
  high: { label: 'Alta', color: 'destructive' },
};

const countries = [
  { code: 'MZ', name: 'Moçambique' },
  { code: 'AO', name: 'Angola' },
  { code: 'ZA', name: 'África do Sul' },
  { code: 'KE', name: 'Quénia' },
  { code: 'GH', name: 'Gana' },
  { code: 'NG', name: 'Nigéria' },
  { code: 'RW', name: 'Ruanda' },
  { code: 'TZ', name: 'Tanzânia' },
  { code: 'UG', name: 'Uganda' },
  { code: 'ZW', name: 'Zimbabué' },
  { code: 'ZM', name: 'Zâmbia' },
  { code: 'MW', name: 'Malawi' },
];

const sectors = [
  { value: 'agriculture', label: 'Agricultura e Agroindústria' },
  { value: 'mining', label: 'Mineração e Recursos Naturais' },
  { value: 'manufacturing', label: 'Manufatura e Indústria' },
  { value: 'technology', label: 'Tecnologia e Serviços Digitais' },
  { value: 'logistics', label: 'Logística e Transporte' },
  { value: 'finance', label: 'Finanças e Seguros' },
  { value: 'energy', label: 'Energia e Recursos Renováveis' },
  { value: 'construction', label: 'Construção e Infraestrutura' },
  { value: 'healthcare', label: 'Saúde e Farmacêutica' },
  { value: 'education', label: 'Educação e Formação' },
  { value: 'tourism', label: 'Turismo e Hotelaria' },
  { value: 'retail', label: 'Retalho e Comércio' },
  { value: 'services', label: 'Serviços Profissionais' },
  { value: 'other', label: 'Outro' },
];

export function Marketplace() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedSector, setSelectedSector] = useState<string>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ['marketplace', searchQuery, selectedType, selectedSector, selectedCountry],
    queryFn: async () => {
      let query = supabase
        .from('opportunities')
        .select(`
          *,
          company:companies!opportunities_company_id_fkey(name, country_code, verification_level)
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(50);

      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
      }
      if (selectedType !== 'all') {
        query = query.eq('type', selectedType);
      }
      if (selectedSector !== 'all') {
        query = query.eq('sector', selectedSector);
      }
      if (selectedCountry !== 'all') {
        query = query.contains('target_countries', [selectedCountry]);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Listing[];
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Marketplace B2B</h1>
          <p className="text-body text-muted-foreground">Explore oportunidades de negócio em toda a África</p>
        </div>
        <Button asChild>
          <Link to="/marketplace/create"><Plus className="h-5 w-5 mr-2" />Criar Listagem</Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar listagens..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Tipo" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="buy">Procuro</SelectItem>
                <SelectItem value="sell">Ofereço</SelectItem>
                <SelectItem value="partnership">Parceria</SelectItem>
                <SelectItem value="investment">Investimento</SelectItem>
                <SelectItem value="service">Serviço</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedSector} onValueChange={setSelectedSector}>
              <SelectTrigger className="w-[200px]"><SelectValue placeholder="Setor" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os setores</SelectItem>
                {sectors.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="País" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os países</SelectItem>
                {countries.map((c) => <SelectItem key={c.code} value={c.code}>{c.name} ({c.code})</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Listagens ({listings.length})</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="animate-pulse flex items-start gap-4 p-4 border rounded-lg">
                  <div className="h-12 w-12 rounded-xl bg-muted" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 bg-muted rounded" />
                    <div className="h-4 w-1/2 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="text-center py-16">
              <h3 className="text-heading-sm font-semibold mb-2">Nenhuma listagem encontrada</h3>
              <p className="text-body text-muted-foreground mb-6">Ajuste os filtros ou crie a sua listagem.</p>
              <Button asChild><Link to="/marketplace/create">Criar listagem</Link></Button>
            </div>
          ) : (
            <ScrollArea className="max-h-[700px]">
              <div className="space-y-3">
                {listings.map((listing) => (
                  <Link key={listing.id} to={`/marketplace/${listing.id}`} className="block">
                    <div className="flex items-start gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-medium text-foreground truncate">{listing.title}</h4>
                          <Badge variant={typeLabels[listing.type]?.color as any}>{typeLabels[listing.type]?.label}</Badge>
                        </div>
                        <p className="text-body-sm text-muted-foreground truncate mt-1">{listing.description}</p>
                        <div className="flex items-center gap-3 mt-2 flex-wrap text-body-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{listing.targetCountries.slice(0, 3).join(', ')}</span>
                          <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{listing.companyName}</span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </Link>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}