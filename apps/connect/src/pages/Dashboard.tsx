import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { 
  Search, Building2, MessageSquare, Globe, 
  Plus, Package, ChevronRight, Check, Target,
  MapPin
} from 'lucide-react';
import { formatCurrency, formatRelativeTime, formatNumber } from '@afriglobal/ui/lib/utils';
import { useAuthStore } from '@/hooks/useAuthStore';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';
import { 
  KPICard, ChartCard, MapWidget, ActivityFeed, RegionalStatsWidget,
  CorridorWidget, PipelineWidget
} from '@/components/widgets';

// African countries data for map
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
  { code: 'UG', name: 'Uganda', center: { lat: 1.3733, lng: 32.2903 }, value: 28000 },
  { code: 'RW', name: 'Ruanda', center: { lat: -1.9403, lng: 29.8739 }, value: 18000 },
  { code: 'ZW', name: 'Zimbabué', center: { lat: -19.0154, lng: 29.1549 }, value: 34000 },
  { code: 'ZM', name: 'Zâmbia', center: { lat: -13.1339, lng: 27.8493 }, value: 22000 },
  { code: 'BW', name: 'Botswana', center: { lat: -22.3285, lng: 24.6849 }, value: 15000 },
  { code: 'MW', name: 'Malawi', center: { lat: -13.2543, lng: 34.3015 }, value: 12000 },
];

// Demo corridors for map
const demoCorridors = [
  { from: 'Maputo (MZ)', to: 'Joanesburgo (ZA)', fromCoords: [-25.9692, 32.5732] as [number, number], toCoords: [-26.2041, 28.0473] as [number, number], volume: 45000, time: '2-3 dias', cost: 0.12, reliability: 92, modes: 'Rodoviário/Ferroviário', status: 'operational' as const },
  { from: 'Beira (MZ)', to: 'Harare (ZW)', fromCoords: [-19.8333, 34.8500] as [number, number], toCoords: [-17.8292, 31.0522] as [number, number], volume: 28000, time: '4 dias', cost: 0.15, reliability: 88, modes: 'Rodoviário', status: 'operational' as const },
  { from: 'Nacala (MZ)', to: 'Lilongwe (MW)', fromCoords: [-14.5428, 40.6728] as [number, number], toCoords: [-13.9833, 33.7833] as [number, number], volume: 18000, time: '5 dias', cost: 0.18, reliability: 85, modes: 'Ferroviário/Rodoviário', status: 'partial' as const },
  { from: 'Mombasa (KE)', to: 'Kampala (UG)', fromCoords: [-4.0435, 39.6682] as [number, number], toCoords: [0.3476, 32.5825] as [number, number], volume: 62000, time: '4 dias', cost: 0.14, reliability: 90, modes: 'Ferroviário/Rodoviário', status: 'operational' as const },
  { from: 'Lagos (NG)', to: 'Kano (NG)', fromCoords: [6.5244, 3.3792] as [number, number], toCoords: [12.0022, 8.5919] as [number, number], volume: 38000, time: '3 dias', cost: 0.11, reliability: 87, modes: 'Rodoviário/Ferroviário', status: 'operational' as const },
];

const typeLabels: Record<string, { label: string; color: string }> = {
  buy: { label: 'Procuro', color: 'destructive' },
  sell: { label: 'Ofereço', color: 'success' },
  partnership: { label: 'Parceria', color: 'primary' },
  investment: { label: 'Investimento', color: 'warning' },
  service: { label: 'Serviço', color: 'info' },
};

const statusLabels: Record<string, { label: string; color: string }> = {
  negotiating: { label: 'A negociar', color: 'warning' },
  agreed: { label: 'Acordado', color: 'info' },
  contract_signed: { label: 'Contrato assinado', color: 'primary' },
  payment_pending: { label: 'Pagamento pendente', color: 'warning' },
  payment_confirmed: { label: 'Pagamento confirmado', color: 'success' },
  delivery_pending: { label: 'Entrega pendente', color: 'info' },
  delivered: { label: 'Entregue', color: 'primary' },
  completed: { label: 'Concluído', color: 'success' },
  disputed: { label: 'Em disputa', color: 'destructive' },
  cancelled: { label: 'Cancelado', color: 'muted' },
};

// Regional stats
const regionalStats = [
  { code: 'MZ', name: 'Moçambique', value: 125000, change: 12, unit: 'ton', color: '#10b981' },
  { code: 'ZA', name: 'África do Sul', value: 285000, change: 8, unit: 'ton', color: '#3b82f6' },
  { code: 'KE', name: 'Quénia', value: 98000, change: 15, unit: 'ton', color: '#f59e0b' },
  { code: 'NG', name: 'Nigéria', value: 156000, change: 5, unit: 'ton', color: '#8b5cf6' },
];

// Pipeline stages
const pipelineStages = [
  { id: 'prospecting', name: 'Prospecção', count: 45, value: 1250000, conversion: 12, color: '#3b82f6' },
  { id: 'qualification', name: 'Qualificação', count: 28, value: 890000, conversion: 28, color: '#f59e0b' },
  { id: 'proposal', name: 'Proposta', count: 15, value: 680000, conversion: 45, color: '#8b5cf6' },
  { id: 'negotiation', name: 'Negociação', count: 8, value: 420000, conversion: 65, color: '#f59e0b' },
  { id: 'closed', name: 'Fechado', count: 5, value: 285000, conversion: 100, color: '#10b981' },
];

// Demo activities for activity feed
const demoActivities = [
  { id: '1', type: 'payment_received' as const, title: 'Pagamento confirmado', description: '$45.000 recebidos — Milho para Malawi', time: 'Há 15 min', amount: 45000, currency: '$' },
  { id: '2', type: 'match' as const, title: 'Novo match 92%', description: 'Exportador de caju no Gana procura parceiro logístico', time: 'Há 4 horas' },
  { id: '3', type: 'verification' as const, title: 'Nova empresa verificada', description: 'AgroTech Quénia — Verificação Nível 3', time: 'Há 6 horas' },
  { id: '4', type: 'alert' as const, title: 'Alerta Intelligence', description: 'Novo requisito fitossanitário na Zâmbia afeta exportação de soja', time: 'Ontem' },
  { id: '5', type: 'deal' as const, title: 'Deal fechado', description: 'Contrato assinado — $28.500 — Feijão para Zâmbia', time: 'Há 2 horas', amount: 28500, currency: '$' },
  { id: '6', type: 'message' as const, title: 'Nova mensagem', description: 'Comprador pediu amostra de caju', time: 'Há 30 min' },
  { id: '7', type: 'payment_received' as const, title: 'Pagamento recebido', description: '$12.300 recebidos — Caju para Vietname', time: 'Há 3 horas', amount: 12300, currency: '$' },
];

export function Dashboard() {
  const { profile, company } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'opportunities' | 'deals' | 'activity' | 'map'>('opportunities');

  const { data: opportunities = [], isLoading: oppLoading } = useQuery({
    queryKey: ['my-opportunities', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('opportunities')
        .select(`
          *,
          company:companies!opportunities_company_id_fkey(name, country_code, verification_level)
        `)
        .eq('company_id', company?.id)
        .order('created_at', { ascending: false })
        .limit(10);
      if (error) throw error;
      return data as any[];
    },
    enabled: !!company?.id,
  });

  const { data: deals = [], isLoading: dealsLoading } = useQuery({
    queryKey: ['my-deals', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('deals')
        .select(`
          *,
          buyer:companies!deals_buyer_id_fkey(name),
          seller:companies!deals_seller_id_fkey(name)
        `)
        .or(`buyer_id.eq.${company?.id},seller_id.eq.${company?.id}`)
        .order('updated_at', { ascending: false })
        .limit(10);
      if (error) throw error;
      return data as any[];
    },
    enabled: !!company?.id,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">
            Olá, {profile?.full_name?.split(' ')[0] || 'Utilizador'}
          </h1>
          <p className="text-body text-muted-foreground">
            {company?.name} • {company?.country_code}
            {company?.verification_level && (
              <>
                <span className="mx-2">•</span>
                <Badge variant={`verification${company.verification_level}` as any}>
                  Verificação Nível {company.verification_level}
                </Badge>
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="default" size="sm"><Link to="/marketplace/create"><Plus className="h-4 w-4 mr-2" />Nova Oportunidade</Link></Button>
          <Button asChild variant="outline" size="sm"><Link to="/opportunities"><Search className="h-4 w-4 mr-2" />Ver Matches</Link></Button>
          <Button asChild variant="success" size="sm"><Link to="/conversations"><MessageSquare className="h-4 w-4 mr-2" />Nova Conversa</Link></Button>
          <Button asChild variant="default" size="sm"><Link to="/intelligence"><Globe className="h-4 w-4 mr-2" />Intelligence</Link></Button>
          <Button asChild variant="outline" size="sm"><Link to="/map"><MapPin className="h-4 w-4 mr-2" />Mapa Regional</Link></Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Oportunidades Ativas"
          value={opportunities.length}
          change="+3 esta semana"
          changeType="positive"
          icon={<Target className="h-5 w-5" />}
          color="primary"
          subtitle={`De ${opportunities.filter(o => (o as any).type === 'sell').length} ofertas`}
        />
        <KPICard
          label="Chats Ativos"
          value={deals.filter(d => (d as any).status === 'negotiating').length + 3}
          change="2 novos hoje"
          changeType="positive"
          icon={<MessageSquare className="h-5 w-5" />}
          color="success"
          subtitle={`${deals.length} negócios totais`}
        />
        <KPICard
          label="Negócios em Curso"
          value={deals.filter(d => ['negotiating', 'agreed', 'contract_signed'].includes((d as any).status)).length}
          change="1 fechado hoje"
          changeType="positive"
          icon={<Package className="h-5 w-5" />}
          color="success"
          subtitle={`$${formatNumber(deals.reduce((sum, d) => sum + (d as any).value, 0))} em pipeline`}
        />
        <KPICard
          label="Rating da Empresa"
          value={company?.verification_level ? `${company.verification_level}/4` : 'N/A'}
          change={company?.verification_level ? 'Verificado' : 'Pendente'}
          changeType="positive"
          icon={<Check className="h-5 w-5" />}
          color="primary"
          subtitle={company?.verification_level ? `Nível ${company.verification_level}` : 'Aguardando verificação'}
        />
      </div>

      {/* Regional Map & Stats */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MapWidget
            title="Atividade Regional"
            subtitle="Volume de oportunidades por país africano"
            regions={africanCountries}
            onRegionClick={(region) => console.log('Region clicked:', region)}
            height="h-[350px]"
          />
        </div>
        <div>
          <RegionalStatsWidget
            title="Volume por País"
            subtitle="Top 4 países por volume de oportunidades"
            stats={regionalStats}
            className=""
          />
        </div>
      </div>

      {/* Pipeline & Corridor Map */}
      <div className="grid lg:grid-cols-2 gap-6">
        <PipelineWidget
          title="Pipeline de Vendas"
          subtitle="Acompanhe suas oportunidades do lead ao fechamento"
          stages={pipelineStages}
        />
        <CorridorWidget
          corridors={demoCorridors}
          height="h-[350px]"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="opportunities">Oportunidades ({opportunities.length})</TabsTrigger>
          <TabsTrigger value="deals">Negócios ({deals.length})</TabsTrigger>
          <TabsTrigger value="activity">Atividade ({demoActivities.length})</TabsTrigger>
          <TabsTrigger value="map">Mapa Regional</TabsTrigger>
        </TabsList>

        <TabsContent value="opportunities">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>As Minhas Oportunidades</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link to="/marketplace/create"><Plus className="h-4 w-4 mr-2" />Nova</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {oppLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse flex items-center gap-4 p-4 border rounded-lg">
                      <div className="h-12 w-12 rounded-lg bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-3/4 bg-muted rounded" />
                        <div className="h-4 w-1/2 bg-muted rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : opportunities.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-heading-sm font-semibold mb-2">Nenhuma oportunidade ainda</h3>
                  <p className="text-body text-muted-foreground mb-6">Crie a sua primeira listagem para começar a receber matches.</p>
                  <Button asChild>
                    <Link to="/marketplace/create">Criar oportunidade</Link>
                  </Button>
                </div>
              ) : (
                <ScrollArea className="max-h-[500px]">
                  <div className="space-y-3">
                    {opportunities.map((opp: any) => (
                      <Link key={opp.id} to={`/marketplace/${opp.id}`} className="block">
                        <div className="flex items-center gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors group">
                          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Building2 className="h-6 w-6 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-medium text-foreground truncate">{opp.title}</h4>
                              <Badge variant={typeLabels[(opp as any).type]?.color as any}>{typeLabels[(opp as any).type]?.label}</Badge>
                              <Badge variant="outline">{(opp as any).sector}</Badge>
                            </div>
                            <p className="text-body-sm text-muted-foreground truncate mt-1">{(opp as any).companyName} • {(opp as any).companyCountry}</p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Badge variant={((opp as any).matchScore >= 80 ? 'success' : (opp as any).matchScore >= 60 ? 'default' : 'warning')}>
                                Match {(opp as any).matchScore}%
                              </Badge>
                              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                            </div>
                            <p className="text-body-xs text-muted-foreground mt-1">{formatRelativeTime((opp as any).createdAt)}</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deals">
          <Card>
            <CardHeader>
              <CardTitle>Os Meus Negócios</CardTitle>
            </CardHeader>
            <CardContent>
              {dealsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse flex items-center gap-4 p-4 border rounded-lg">
                      <div className="h-12 w-12 rounded-lg bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-3/4 bg-muted rounded" />
                        <div className="h-4 w-1/2 bg-muted rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : deals.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-heading-sm font-semibold mb-2">Nenhum negócio em curso</h3>
                  <p className="text-body text-muted-foreground mb-6">Quando tiver matches qualificados, inicie conversas e feche deals aqui.</p>
                  <Button asChild>
                    <Link to="/opportunities">Ver oportunidades</Link>
                  </Button>
                </div>
              ) : (
                <ScrollArea className="max-h-[500px]">
                  <div className="space-y-3">
                    {deals.map((deal: any) => {
                      const statusInfo = statusLabels[(deal as any).status] || { label: (deal as any).status, color: 'muted' };
                      const isBuyer = (deal as any).buyer_id === company?.id;
                      const counterparty = isBuyer ? (deal as any).seller?.name : (deal as any).buyer?.name;
                      return (
                        <Link key={deal.id} to={`/conversations/${deal.id}`} className="block">
                          <div className="flex items-center gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors group">
                            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                              <Package className="h-6 w-6 text-success" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-medium text-foreground truncate">Deal #{deal.id.slice(0, 8)}</h4>
                                <Badge variant={statusInfo.color as any}>{statusInfo.label}</Badge>
                              </div>
                              <p className="text-body-sm text-muted-foreground truncate mt-1">
                                {counterparty || 'Contraparte'} • {formatCurrency((deal as any).value, (deal as any).currency)}
                              </p>
                            </div>
                            <div className="text-right">
                              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                              <p className="text-body-xs text-muted-foreground mt-1">Última: {formatRelativeTime((deal as any).lastActivity)}</p>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <ActivityFeed
            activities={demoActivities}
            title="Atividade Recente"
            subtitle="Todas as atividades da sua conta e negócios"
            maxItems={10}
          />
        </TabsContent>

        <TabsContent value="map">
          <div className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <MapWidget
                  title="Mapa de Oportunidades Africanas"
                  subtitle="Visualize oportunidades e corredores logísticos"
                  regions={africanCountries}
                  onRegionClick={(region) => console.log('Region:', region)}
                  height="h-[500px]"
                />
              </div>
              <div>
                <ChartCard title="Corredores Principais" subtitle="Volume e status dos corredores logísticos" height="h-[240px]">
                  <div className="space-y-3">
                    {demoCorridors.slice(0, 5).map((corridor, i) => (
                      <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <MapPin className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{corridor.from}</p>
                            <p className="text-body-xs text-muted-foreground">{corridor.to}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{Math.round(corridor.volume/1000)}k ton</p>
                          <p className="text-body-xs text-muted-foreground">{corridor.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ChartCard>
                <RegionalStatsWidget
                  title="Top 5 Países"
                  stats={africanCountries.slice(0, 5).map(c => ({ code: c.code, name: c.name, value: c.value, change: 0, unit: 'ton', color: '#10b981' }))}
                  className=""
                />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}