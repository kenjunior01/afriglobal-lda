import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Label } from '@afriglobal/ui/components/ui/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { Separator } from '@afriglobal/ui/components/ui/Separator';
import { cn, formatRelativeTime } from '@afriglobal/ui/lib/utils';
import { Search, Filter, ChevronRight, Globe, Building2, DollarSign, Package, TrendingUp, Target, ExternalLink } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';

interface Opportunity {
  id: string;
  type: 'buy' | 'sell' | 'partnership' | 'investment' | 'service';
  title: string;
  description: string;
  sector: string;
  subSector?: string;
  targetCountries: string[];
  volumeMin?: number;
  volumeMax?: number;
  volumeUnit: string;
  priceMin?: number;
  priceMax?: number;
  currency: string;
  urgency: 'low' | 'medium' | 'high';
  status: 'draft' | 'active' | 'paused' | 'closed' | 'expired';
  matchScore?: number;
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
  { code: 'BW', name: 'Botswana' },
  { code: 'NA', name: 'Namíbia' },
  { code: 'SZ', name: 'Eswatini' },
  { code: 'LS', name: 'Lesoto' },
  { code: 'MU', name: 'Maurícia' },
  { code: 'SC', name: 'Seicheles' },
  { code: 'KM', name: 'Comores' },
  { code: 'CV', name: 'Cabo Verde' },
  { code: 'ST', name: 'São Tomé e Príncipe' },
  { code: 'GW', name: 'Guiné-Bissau' },
  { code: 'GN', name: 'Guiné' },
  { code: 'SL', name: 'Serra Leoa' },
  { code: 'LR', name: 'Libéria' },
  { code: 'CI', name: 'Costa do Marfim' },
  { code: 'BF', name: 'Burkina Faso' },
  { code: 'ML', name: 'Mali' },
  { code: 'NE', name: 'Níger' },
  { code: 'TD', name: 'Chade' },
  { code: 'CF', name: 'Rep. Centro-Africana' },
  { code: 'CG', name: 'Congo' },
  { code: 'CD', name: 'RD Congo' },
  { code: 'GA', name: 'Gabão' },
  { code: 'GQ', name: 'Guiné Equatorial' },
  { code: 'DJ', name: 'Djibuti' },
  { code: 'ER', name: 'Eritreia' },
  { code: 'ET', name: 'Etiópia' },
  { code: 'SO', name: 'Somália' },
  { code: 'SD', name: 'Sudão' },
  { code: 'SS', name: 'Sudão do Sul' },
  { code: 'EG', name: 'Egito' },
  { code: 'LY', name: 'Líbia' },
  { code: 'TN', name: 'Tunísia' },
  { code: 'DZ', name: 'Argélia' },
  { code: 'MA', name: 'Marrocos' },
  { code: 'MR', name: 'Mauritânia' },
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

export function Opportunities() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedSector, setSelectedSector] = useState<string>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('all');

  const { data: opportunities = [], isLoading } = useQuery({
    queryKey: ['opportunities', searchQuery, selectedType, selectedSector, selectedCountry, selectedUrgency],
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
      if (selectedUrgency !== 'all') {
        query = query.eq('urgency', selectedUrgency);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Opportunity[];
    },
  });

  const filteredOpportunities = opportunities.filter(opp => {
    if (searchQuery && !opp.title.toLowerCase().includes(searchQuery.toLowerCase()) && !opp.description.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Oportunidades de Negócio</h1>
          <p className="text-body text-muted-foreground">Descubra matches inteligentes para a sua empresa</p>
        </div>
        <Button asChild size="lg">
          <Link to="/marketplace/create"><Plus className="h-5 w-5 mr-2" />Criar Oportunidade</Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por título, descrição, empresa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="buy">Procuro (Buy)</SelectItem>
                <SelectItem value="sell">Ofereço (Sell)</SelectItem>
                <SelectItem value="partnership">Parceria</SelectItem>
                <SelectItem value="investment">Investimento</SelectItem>
                <SelectItem value="service">Serviço</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedSector} onValueChange={setSelectedSector}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Setor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os setores</SelectItem>
                {sectors.map((s) => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="País-alvo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os países</SelectItem>
                {countries.map((c) => (
                  <SelectItem key={c.code} value={c.code}>{c.name} ({c.code})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedUrgency} onValueChange={setSelectedUrgency}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Urgência" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
                <SelectItem value="medium">Média</SelectItem>
                <SelectItem value="low">Baixa</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Resultados ({filteredOpportunities.length})</CardTitle>
          <div className="flex items-center gap-2">
            <Tabs defaultValue="cards" className="hidden lg:flex">
              <TabsList>
                <TabsTrigger value="cards">Cards</TabsTrigger>
                <TabsTrigger value="list">Lista</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {isLoading ? (
            <ScrollArea className="max-h-[600px]">
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="animate-pulse flex items-start gap-4 p-4 border rounded-lg">
                    <div className="h-12 w-12 rounded-xl bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 bg-muted rounded" />
                      <div className="h-4 w-1/2 bg-muted rounded" />
                      <div className="h-3 w-1/3 bg-muted rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          ) : filteredOpportunities.length === 0 ? (
            <div className="text-center py-16">
              <Target className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-heading-sm font-semibold mb-2">Nenhuma oportunidade encontrada</h3>
              <p className="text-body text-muted-foreground mb-6">Tente ajustar os filtros ou crie a sua própria oportunidade.</p>
              <Button asChild>
                <Link to="/marketplace/create">Criar oportunidade</Link>
              </Button>
            </div>
          ) : (
            <ScrollArea className="max-h-[700px]">
              <div className="space-y-3">
                {filteredOpportunities.map((opp) => (
                  <Link key={opp.id} to={`/marketplace/${opp.id}`} className="block">
                    <div className="flex items-start gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors group">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-medium text-foreground truncate">{opp.title}</h4>
                          <Badge variant={typeLabels[opp.type]?.color as any}>{typeLabels[opp.type]?.label}</Badge>
                          <Badge variant="outline">{opp.sector}</Badge>
                          <Badge variant={urgencyLabels[opp.urgency]?.color as any}>{urgencyLabels[opp.urgency]?.label}</Badge>
                        </div>
                        <p className="text-body-sm text-muted-foreground truncate mt-1 line-clamp-2">{opp.description}</p>
                        <div className="flex items-center gap-3 mt-2 flex-wrap text-body-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{opp.targetCountries.slice(0, 3).join(', ')}{opp.targetCountries.length > 3 ? ' +' : ''}</span>
                          <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{opp.companyName}</span>
                          <span className="flex items-center gap-1"><Shield className="h-3 w-3" />Verificação Nível {opp.companyVerification}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant={opp.matchScore && opp.matchScore >= 80 ? 'success' : opp.matchScore && opp.matchScore >= 60 ? 'primary' : 'warning'}>
                            Match {opp.matchScore || '—'}%
                          </Badge>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                        <p className="text-body-xs text-muted-foreground">{formatRelativeTime(opp.createdAt)}</p>
                      </div>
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