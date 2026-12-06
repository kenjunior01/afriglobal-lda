import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { cn, formatCurrency } from '@afriglobal/ui/lib/utils';
import { Search, ChevronRight, Globe, Building2, DollarSign, Package, TrendingUp, Target, Plus, Users, Filter } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';
import { KPICard, RegionalStatsWidget, MapWidget } from '@/components/widgets';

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

// African countries for map widget
const africanCountries = [
  { code: 'MZ', name: 'Moçambique', center: { lat: -18.6657, lng: 35.5296 }, value: 125000 },
  { code: 'ZA', name: 'África do Sul', center: { lat: -30.5595, lng: 22.9375 }, value: 285000 },
  { code: 'KE', name: 'Quénia', center: { lat: -0.0236, lng: 37.9062 }, value: 98000 },
  { code: 'NG', name: 'Nigéria', center: { lat: 9.0820, lng: 8.6753 }, value: 156000 },
  { code: 'GH', name: 'Gana', center: { lat: 7.9465, lng: -1.0232 }, value: 67000 },
  { code: 'EG', name: 'Egito', center: { lat: 26.8206, lng: 30.8025 }, value: 134000 },
  { code: 'AO', name: 'Angola', center: { lat: -11.2027, lng: 17.8739 }, value: 45000 },
  { code: 'MA', name: 'Marrocos', center: { lat: 31.7917, lng: -7.0926 }, value: 89000 },
  { code: 'ET', name: 'Etiópia', center: { lat: 9.1450, lng: 40.4897 }, value: 56000 },
  { code: 'TZ', name: 'Tanzânia', center: { lat: -6.3690, lng: 34.8888 }, value: 42000 },
];

// Regional stats for marketplace
const marketplaceRegionalStats = [
  { code: 'MZ', name: 'Moçambique', value: 45, change: 12, unit: 'listagens', color: '#10b981' },
  { code: 'ZA', name: 'África do Sul', value: 89, change: 8, unit: 'listagens', color: '#3b82f6' },
  { code: 'KE', name: 'Quénia', value: 34, change: 15, unit: 'listagens', color: '#f59e0b' },
  { code: 'NG', name: 'Nigéria', value: 67, change: 5, unit: 'listagens', color: '#8b5cf6' },
];

export function Marketplace() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedSector, setSelectedSector] = useState<string>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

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

  // Compute stats
  const totalListings = listings.length;
  const sellListings = listings.filter(l => l.type === 'sell').length;
  const buyListings = listings.filter(l => l.type === 'buy').length;
  const partnershipListings = listings.filter(l => l.type === 'partnership').length;
  const uniqueCountries = new Set(listings.flatMap(l => l.targetCountries)).size;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Marketplace B2B</h1>
          <p className="text-body text-muted-foreground">Explore oportunidades de negócio em toda a África</p>
        </div>
        <Button asChild>
          <Link to="/marketplace/create"><Plus className="h-5 w-5 mr-2" />Criar Listagem</Link>
        </Button>
      </div>

      {/* KPI Stats Row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPICard
          label="Total de Listagens"
          value={totalListings}
          change="+12% vs mês anterior"
          changeType="positive"
          icon={<Package className="h-5 w-5" />}
          color="primary"
          subtitle={`Em ${uniqueCountries} países`}
        />
        <KPICard
          label="Ofertas (Sell)"
          value={sellListings}
          change="+8%"
          changeType="positive"
          icon={<TrendingUp className="h-5 w-5" />}
          color="success"
        />
        <KPICard
          label="Procuras (Buy)"
          value={buyListings}
          change="+15%"
          changeType="positive"
          icon={<Target className="h-5 w-5" />}
          color="destructive"
        />
        <KPICard
          label="Parcerias"
          value={partnershipListings}
          change="+5%"
          changeType="positive"
          icon={<Users className="h-5 w-5" />}
          color="primary"
        />
        <KPICard
          label="Países Ativos"
          value={uniqueCountries}
          change="1 novo esta semana"
          changeType="positive"
          icon={<Globe className="h-5 w-5" />}
          color="info"
        />
      </div>

      {/* Map & Regional Stats */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MapWidget
            title="Atividade no Marketplace"
            subtitle="Volume de listagens por país africano"
            regions={africanCountries}
            height="h-[300px]"
          />
        </div>
        <div>
          <RegionalStatsWidget
            title="Listagens por País"
            subtitle="Top países com mais oportunidades"
            stats={marketplaceRegionalStats}
            className=""
          />
        </div>
      </div>

      {/* Filters Card */}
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
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setViewMode('list')} className={viewMode === 'list' ? 'bg-primary text-primary-foreground' : ''}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="18" x2="20" y2="18"></line></svg>
              </Button>
              <Button variant="outline" size="icon" onClick={() => setViewMode('grid')} className={viewMode === 'grid' ? 'bg-primary text-primary-foreground' : ''}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect></svg>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader>
          <div className="flex flex-row items-center justify-between">
            <CardTitle>Listagens ({listings.length})</CardTitle>
            {selectedType !== 'all' || selectedSector !== 'all' || selectedCountry !== 'all' || searchQuery && (
              <Button variant="ghost" size="sm" onClick={() => { setSearchQuery(''); setSelectedType('all'); setSelectedSector('all'); setSelectedCountry('all'); }}>
                <Filter className="h-4 w-4 mr-1" /> Limpar filtros
              </Button>
            )}
          </div>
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
              <Package className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-heading-sm font-semibold mb-2">Nenhuma listagem encontrada</h3>
              <p className="text-body text-muted-foreground mb-6">Ajuste os filtros ou crie a sua listagem.</p>
              <Button asChild><Link to="/marketplace/create">Criar listagem</Link></Button>
            </div>
          ) : (
            <ScrollArea className="max-h-[700px]">
              <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
                {listings.map((listing) => (
                  <Link key={listing.id} to={`/marketplace/${listing.id}`} className="block">
                    <div className={cn(
                      "flex items-start gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors group",
                      viewMode === 'grid' && "flex-col items-center text-center gap-3"
                    )}>
                      <div className={cn(
                        "flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center",
                        viewMode === 'grid' && "mx-auto"
                      )}>
                        <Building2 className="h-6 w-6 text-primary" />
                      </div>
                      <div className={cn("flex-1 min-w-0", viewMode === 'grid' && "w-full")}>
                        <div className={cn("flex items-center gap-2 flex-wrap", viewMode === 'grid' && "justify-center")}>
                          <h4 className="font-medium text-foreground truncate">{listing.title}</h4>
                          <Badge variant={typeLabels[listing.type]?.color as any}>{typeLabels[listing.type]?.label}</Badge>
                        </div>
                        <p className={cn("text-body-sm text-muted-foreground truncate mt-1", viewMode === 'grid' && "line-clamp-2")}>{listing.description}</p>
                        <div className={cn("flex items-center gap-3 mt-2 flex-wrap text-body-xs text-muted-foreground", viewMode === 'grid' && "justify-center")}>
                          <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{listing.targetCountries.slice(0, 3).join(', ')}</span>
                          <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{listing.companyName}</span>
                          {(listing.priceMin || listing.priceMax) && (
                            <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />
                              {listing.priceMin && listing.priceMax ? `${formatCurrency(listing.priceMin!)} - ${formatCurrency(listing.priceMax!)}` : listing.priceMin ? `a partir de ${formatCurrency(listing.priceMin!)}` : `até ${formatCurrency(listing.priceMax!)}`}
                              {listing.currency}
                            </span>
                          )}
                          {(listing.volumeMin || listing.volumeMax) && (
                            <span className="flex items-center gap-1"><Package className="h-3 w-3" />
                              {listing.volumeMin && listing.volumeMax ? `${listing.volumeMin!.toLocaleString()} - ${listing.volumeMax!.toLocaleString()}` : listing.volumeMin ? `mín ${listing.volumeMin!.toLocaleString()}` : `máx ${listing.volumeMax!.toLocaleString()}`}
                              {listing.volumeUnit}
                            </span>
                          )}
                        </div>
                      </div>
                      {viewMode === 'list' && <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />}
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