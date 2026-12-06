import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Avatar, AvatarFallback, AvatarImage } from '@afriglobal/ui/components/ui/Avatar';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { Separator } from '@afriglobal/ui/components/ui/Separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { BarChart3, Search, Building2, MessageSquare, Globe, TrendingUp, Users, Package, DollarSign, Clock, ArrowUpRight, ArrowDownRight, Minus, Plus, ExternalLink, ChevronRight, Check } from 'lucide-react';
import { cn, formatCurrency, formatRelativeTime } from '@afriglobal/ui/lib/utils';
import { useAuthStore } from '@/hooks/useAuthStore';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';

interface Opportunity {
  id: string;
  type: 'buy' | 'sell' | 'partnership' | 'investment' | 'service';
  title: string;
  sector: string;
  targetCountries: string[];
  matchScore: number;
  companyName: string;
  companyCountry: string;
  companyVerification: number;
  createdAt: string;
}

interface Deal {
  id: string;
  status: string;
  value: number;
  currency: string;
  counterparty: string;
  lastActivity: string;
  buyer_id?: string;
  seller?: { name: string };
  buyer?: { name: string };
}

interface KPI {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
  color?: 'success' | 'destructive' | 'primary';
}

const kpiCards: KPI[] = [
  { label: 'Minhas Oportunidades', value: '12', change: '+3 esta semana', changeType: 'positive', icon: <Target className="h-5 w-5" />, color: 'primary' },
  { label: 'Chats Ativos', value: '5', change: '2 novos', changeType: 'positive', icon: <MessageSquare className="h-5 w-5" />, color: 'success' },
  { label: 'Negócios em Curso', value: '3', change: '1 fechado', changeType: 'positive', icon: <Package className="h-5 w-5" />, color: 'success' },
  { label: 'Rating Médio', value: '4.8', change: '+0.2', changeType: 'positive', icon: <TrendingUp className="h-5 w-5" />, color: 'primary' },
];

const quickActions = [
  { label: 'Nova Oportunidade', href: '/marketplace/create', icon: Plus, color: 'primary' },
  { label: 'Ver Matches', href: '/opportunities', icon: Search, color: 'secondary' },
  { label: 'Nova Conversa', href: '/conversations', icon: MessageSquare, color: 'success' },
  { label: 'Intelligence', href: '/intelligence', icon: Globe, color: 'info' },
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

export function Dashboard() {
  const { profile, company } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'opportunities' | 'deals' | 'activity'>('opportunities');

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
      return data as Opportunity[];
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
      return data as Deal[];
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
          {quickActions.map((action) => (
            <Button
              key={action.label}
              variant={action.color === 'primary' ? 'default' : action.color === 'success' ? 'success' : action.color === 'info' ? 'default' : 'outline'}
              asChild
              size="sm"
              className={cn('gap-1.5', action.color === 'info' && 'bg-info/10 text-info hover:bg-info/20')}
            >
              <Link to={action.href}>
                <action.icon className="h-4 w-4" />
                {action.label}
              </Link>
            </Button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.label} className="hover:border-primary/50 transition-colors">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-body-sm text-muted-foreground">{kpi.label}</p>
                  <p className="text-display-sm font-bold text-foreground mt-1">{kpi.value}</p>
                  {kpi.change && (
                    <p className={cn(
                      'text-body-xs mt-1 flex items-center gap-1',
                      kpi.changeType === 'positive' && 'text-success',
                      kpi.changeType === 'negative' && 'text-destructive',
                      kpi.changeType === 'neutral' && 'text-muted-foreground'
                    )}>
                      {kpi.changeType === 'positive' && <ArrowUpRight className="h-3 w-3" />}
                      {kpi.changeType === 'negative' && <ArrowDownRight className="h-3 w-3" />}
                      {kpi.changeType === 'neutral' && <Minus className="h-3 w-3" />}
                      {kpi.change}
                    </p>
                  )}
                </div>
                <div className={cn('p-2 rounded-xl', kpi.color === 'success' ? 'bg-success/10' : kpi.color === 'destructive' ? 'bg-destructive/10' : 'bg-primary/10')}>
                  {kpi.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "opportunities" | "deals" | "activity")} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="opportunities">Oportunidades ({opportunities.length})</TabsTrigger>
          <TabsTrigger value="deals">Negócios ({deals.length})</TabsTrigger>
          <TabsTrigger value="activity">Atividade Recente</TabsTrigger>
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
                    {opportunities.map((opp) => (
                      <Link key={opp.id} to={`/marketplace/${opp.id}`} className="block">
                        <div className="flex items-center gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors group">
                          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Building2 className="h-6 w-6 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-medium text-foreground truncate">{opp.title}</h4>
                              <Badge variant={typeLabels[opp.type]?.color as any}>{typeLabels[opp.type]?.label}</Badge>
                              <Badge variant="outline">{opp.sector}</Badge>
                            </div>
                            <p className="text-body-sm text-muted-foreground truncate mt-1">{opp.companyName} • {opp.companyCountry}</p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Badge variant={opp.matchScore >= 80 ? 'success' : opp.matchScore >= 60 ? 'default' : 'warning'}>
                                Match {opp.matchScore}%
                              </Badge>
                              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                            </div>
                            <p className="text-body-xs text-muted-foreground mt-1">{formatRelativeTime(opp.createdAt)}</p>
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
                    {deals.map((deal) => {
                      const statusInfo = statusLabels[deal.status] || { label: deal.status, color: 'muted' };
                      const isBuyer = deal.buyer_id === company?.id;
                      const counterparty = isBuyer ? deal.seller?.name : deal.buyer?.name;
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
                                {counterparty || 'Contraparte'} • {formatCurrency(deal.value, deal.currency)}
                              </p>
                            </div>
                            <div className="text-right">
                              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                              <p className="text-body-xs text-muted-foreground mt-1">Última: {formatRelativeTime(deal.lastActivity)}</p>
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
          <Card>
            <CardHeader>
              <CardTitle>Atividade Recente</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-h-[500px]">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">Nova mensagem no Deal #AFR-2024-012</p>
                      <p className="text-body-sm text-muted-foreground">Comprador confirmou pagamento de $45.000</p>
                    </div>
                    <span className="text-body-xs text-muted-foreground">Há 15 min</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                      <Check className="h-5 w-5 text-success" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">Pagamento confirmado</p>
                      <p className="text-body-sm text-muted-foreground">$28.500 recebidos — Milho para Malawi</p>
                    </div>
                    <span className="text-body-xs text-muted-foreground">Há 2 horas</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
                      <TrendingUp className="h-5 w-5 text-warning" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">Novo match 92%</p>
                      <p className="text-body-sm text-muted-foreground">Exportador de caju no Gana procura parceiro logístico</p>
                    </div>
                    <span className="text-body-xs text-muted-foreground">Há 4 horas</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-info/10 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-info" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">Nova empresa verificada</p>
                      <p className="text-body-sm text-muted-foreground">AgroTech Quénia — Verificação Nível 3</p>
                    </div>
                    <span className="text-body-xs text-muted-foreground">Há 6 horas</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">Alerta Intelligence</p>
                      <p className="text-body-sm text-muted-foreground">Novo requisito fitossanitário na Zâmbia afeta exportação de soja</p>
                    </div>
                    <span className="text-body-xs text-muted-foreground">Ontem</span>
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Need to import Target
import { Target } from 'lucide-react';