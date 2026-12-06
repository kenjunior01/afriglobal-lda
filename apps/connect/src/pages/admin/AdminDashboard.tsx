import { useState } from 'react';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@afriglobal/ui/components/ui/Table';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { cn, formatCurrency, formatNumber } from '@afriglobal/ui/lib/utils';
import { Users, Building2, Package, DollarSign, TrendingUp, AlertTriangle, Shield, Activity, Globe, Database, RefreshCw, Download } from 'lucide-react';

interface AdminStats {
  usersActive24h: number;
  companiesVerified: number;
  dealsNegotiating: number;
  conversionRate: number;
  mrr: number;
  arr: number;
  newSubscriptions: number;
  churnRate: number;
  matchesGenerated: number;
  matchToChatRate: number;
  chatToDealRate: number;
  avgMatchScore: number;
  fraudAlerts: number;
  suspiciousAccounts: number;
  openDisputes: number;
  kycPending: number;
  apiLatencyP95: number;
  errorRate: number;
  edgeInvocations: number;
  dbConnections: number;
  cacheHitRate: number;
}

const stats = [
  { key: 'usersActive24h', label: 'Utilizadores ativos 24h', icon: Users, color: 'primary' },
  { key: 'companiesVerified', label: 'Empresas verificadas', icon: Building2, color: 'success' },
  { key: 'dealsNegotiating', label: 'Negócios a negociar', icon: Package, color: 'warning' },
  { key: 'conversionRate', label: 'Taxa conversão chat→deal', icon: TrendingUp, color: 'info', format: 'percent' },
  { key: 'mrr', label: 'MRR', icon: DollarSign, color: 'primary', format: 'currency' },
  { key: 'arr', label: 'ARR', icon: DollarSign, color: 'success', format: 'currency' },
];

const adminStats: AdminStats = {
  usersActive24h: 1247,
  companiesVerified: 892,
  dealsNegotiating: 156,
  conversionRate: 0.23,
  mrr: 45600,
  arr: 547200,
  newSubscriptions: 23,
  churnRate: 0.021,
  matchesGenerated: 3421,
  matchToChatRate: 0.34,
  chatToDealRate: 0.18,
  avgMatchScore: 67,
  fraudAlerts: 3,
  suspiciousAccounts: 7,
  openDisputes: 2,
  kycPending: 12,
  apiLatencyP95: 145,
  errorRate: 0.002,
  edgeInvocations: 12847,
  dbConnections: 34,
  cacheHitRate: 0.94,
};

function KPICard({ label, value, change, icon: Icon, color }: { label: string; value: string | number; change?: string; icon: React.ComponentType<{ className?: string }>; color: string }) {
  return (
    <Card className="hover:border-primary/50 transition-colors">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-body-sm text-muted-foreground">{label}</p>
            <p className="text-display-sm font-bold text-foreground mt-1">{value}</p>
            {change && (
              <p className="text-body-xs text-success mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {change}
              </p>
            )}
          </div>
          <div className={cn('p-2 rounded-xl', 'bg-' + color + '/10 text-' + color)}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminDashboard() {
  const [dateRange, setDateRange] = useState('7d');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Painel de Administração</h1>
          <p className="text-body text-muted-foreground">Visão geral da saúde da plataforma e métricas críticas</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1d">Últimas 24h</SelectItem>
              <SelectItem value="7d">Últimos 7 dias</SelectItem>
              <SelectItem value="30d">Últimos 30 dias</SelectItem>
              <SelectItem value="90d">Últimos 90 dias</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm"><RefreshCw className="h-4 w-4 mr-2" />Atualizar</Button>
          <Button size="sm"><Download className="h-4 w-4 mr-2" />Exportar</Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-4">
        {stats.map((stat) => (
          <KPICard
            key={stat.key}
            label={stat.label}
            value={stat.format === 'currency' ? formatCurrency(adminStats[stat.key as keyof AdminStats] as number) : stat.format === 'percent' ? `${(adminStats[stat.key as keyof AdminStats] as number * 100).toFixed(1)}%` : formatNumber(adminStats[stat.key as keyof AdminStats] as number)}
            icon={stat.icon}
            color={stat.color}
            change={stat.key === 'usersActive24h' ? '+12%' : stat.key === 'companiesVerified' ? '+8%' : stat.key === 'dealsNegotiating' ? '-3%' : stat.key === 'conversionRate' ? '+2.1pp' : stat.key === 'mrr' ? '+5.2%' : '+4.8%'}
          />
        ))}
      </div>

      {/* Tabs for detailed views */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="growth">Crescimento</TabsTrigger>
          <TabsTrigger value="matchmaking">Matchmaking</TabsTrigger>
          <TabsTrigger value="security">Segurança</TabsTrigger>
          <TabsTrigger value="infra">Infraestrutura</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Revenue Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Receita por Tier</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end justify-around gap-4">
                  {[
                    { tier: 'Free', value: 45, color: 'muted' },
                    { tier: 'Professional', value: 35, color: 'primary' },
                    { tier: 'Enterprise', value: 15, color: 'success' },
                    { tier: 'Intelligence', value: 5, color: 'warning' },
                  ].map((tier) => (
                    <div key={tier.tier} className="flex flex-col items-center flex-1">
                      <div className="w-full bg-muted rounded-t p-1">
                        <div className={cn('h-full rounded-t bg-gradient-to-t', 'from-' + tier.color + '-500 to-' + tier.color + '-400')} style={{ height: tier.value + '%' }} />
                      </div>
                      <span className="text-body-xs text-muted-foreground mt-2">{tier.tier}</span>
                      <span className="font-medium">{tier.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Funnel */}
            <Card>
              <CardHeader>
                <CardTitle>Funil de Aquisição</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { stage: 'Visitantes', value: 45200, color: 'muted' },
                    { stage: 'Registo', value: 3200, color: 'primary' },
                    { stage: 'Verificação', value: 1850, color: 'info' },
                    { stage: '1ª Listagem', value: 980, color: 'warning' },
                    { stage: '1º Chat', value: 560, color: 'info' },
                    { stage: '1º Deal', value: 142, color: 'success' },
                  ].map((funnel) => (
                    <div key={funnel.stage} className="flex items-center gap-4">
                      <span className="text-body-sm text-muted-foreground w-32 text-right">{funnel.stage}</span>
                      <div className="flex-1 h-6 bg-muted rounded overflow-hidden">
                        <div className={cn('h-full rounded', 'bg-' + funnel.color + '-500')} style={{ width: ((funnel.value / 45200) * 100) + '%' }} />
                      </div>
                      <span className="text-body-sm font-medium w-16 text-right">{formatNumber(funnel.value)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Cohort Retention */}
          <Card>
            <CardHeader>
              <CardTitle>Retenção por Cohort (Semanal)</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-w-full">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cohort</TableHead>
                      <TableHead>Semana 0</TableHead>
                      <TableHead>Semana 1</TableHead>
                      <TableHead>Semana 2</TableHead>
                      <TableHead>Semana 4</TableHead>
                      <TableHead>Semana 8</TableHead>
                      <TableHead>Semana 12</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { cohort: '2024-W01', size: 120, weeks: [100, 78, 65, 52, 41, 35] },
                      { cohort: '2024-W02', size: 98, weeks: [100, 82, 70, 58, 45, 38] },
                      { cohort: '2024-W03', size: 145, weeks: [100, 75, 62, 48, 38, 32] },
                      { cohort: '2024-W04', size: 112, weeks: [100, 80, 68, 55, 43, 36] },
                      { cohort: '2024-W05', size: 134, weeks: [100, 79, 66, 53, 42, 0] },
                      { cohort: '2024-W06', size: 87, weeks: [100, 77, 64, 51, 0, 0] },
                      { cohort: '2024-W07', size: 156, weeks: [100, 81, 69, 0, 0, 0] },
                      { cohort: '2024-W08', size: 103, weeks: [100, 76, 0, 0, 0, 0] },
                    ].map((row) => (
                      <TableRow key={row.cohort}>
                        <TableCell className="font-medium">{row.cohort} ({row.size})</TableCell>
                        {row.weeks.map((week, i) => (
                          <TableCell key={i} className={cn(
                            week === 0 ? 'text-muted-foreground' :
                            week >= 50 ? 'text-success' :
                            week >= 40 ? 'text-warning' :
                            'text-destructive'
                          )}>
                            {week === 0 ? '—' : `${week}%`}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="growth">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Novas Empresas/Semana</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end justify-around gap-2">
                  {[
                    { week: 'W01', value: 23 },
                    { week: 'W02', value: 31 },
                    { week: 'W03', value: 18 },
                    { week: 'W04', value: 27 },
                    { week: 'W05', value: 35 },
                    { week: 'W06', value: 29 },
                    { week: 'W07', value: 42 },
                    { week: 'W08', value: 38 },
                  ].map((d) => (
                    <div key={d.week} className="flex flex-col items-center flex-1">
                      <div className="w-full bg-primary/10 rounded-t" style={{ height: ((d.value / 50) * 100) + '%' }} />
                      <span className="text-body-xs text-muted-foreground mt-1">{d.week}</span>
                      <span className="font-medium">{d.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Churn Rate por Tier</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { tier: 'Free', churn: 0.15, users: 45200 },
                    { tier: 'Professional', churn: 0.032, users: 12400 },
                    { tier: 'Enterprise', churn: 0.018, users: 890 },
                    { tier: 'Intelligence', churn: 0.045, users: 560 },
                  ].map((d) => (
                    <div key={d.tier} className="flex items-center gap-4">
                      <span className="text-body-sm w-24">{d.tier}</span>
                      <div className="flex-1 h-4 bg-muted rounded overflow-hidden">
                        <div className={cn('h-full rounded', d.churn > 0.1 ? 'bg-destructive' : d.churn > 0.03 ? 'bg-warning' : 'bg-success')} style={{ width: `${Math.min((d.churn / 0.15) * 100, 100)}%` }} />
                      </div>
                      <span className="text-body-sm font-medium w-16 text-right">{(d.churn * 100).toFixed(1)}%</span>
                      <span className="text-body-xs text-muted-foreground w-20 text-right">{formatNumber(d.users)} users</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="matchmaking">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Distribuição do Match Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end justify-around gap-2">
                  {[
                    { range: '0-20', value: 12 },
                    { range: '20-40', value: 28 },
                    { range: '40-60', value: 35 },
                    { range: '60-80', value: 18 },
                    { range: '80-100', value: 7 },
                  ].map((d) => (
                    <div key={d.range} className="flex flex-col items-center flex-1">
                      <div className="w-full bg-primary/10 rounded-t" style={{ height: ((d.value / 35) * 100) + '%' }} />
                      <span className="text-body-xs text-muted-foreground mt-1">{d.range}</span>
                      <span className="font-medium">{d.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Países por Volume</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>País</TableHead>
                        <TableHead>Empresas</TableHead>
                        <TableHead>Deals</TableHead>
                        <TableHead>Volume (USD)</TableHead>
                        <TableHead>Taxa Conversão</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { country: 'África do Sul', companies: 342, deals: 89, volume: 2400000, rate: 0.28 },
                        { country: 'Quénia', companies: 287, deals: 67, volume: 1800000, rate: 0.31 },
                        { country: 'Moçambique', companies: 234, deals: 45, volume: 1200000, rate: 0.24 },
                        { country: 'Gana', companies: 189, deals: 34, volume: 950000, rate: 0.29 },
                        { country: 'Nigéria', companies: 156, deals: 28, volume: 870000, rate: 0.22 },
                        { country: 'Ruanda', companies: 98, deals: 19, volume: 450000, rate: 0.33 },
                        { country: 'Angola', companies: 87, deals: 15, volume: 380000, rate: 0.19 },
                        { country: 'Tanzânia', companies: 76, deals: 12, volume: 320000, rate: 0.21 },
                      ].map((row) => (
                        <TableRow key={row.country}>
                          <TableCell className="font-medium">{row.country}</TableCell>
                          <TableCell>{formatNumber(row.companies)}</TableCell>
                          <TableCell>{formatNumber(row.deals)}</TableCell>
                          <TableCell>{formatCurrency(row.volume)}</TableCell>
                          <TableCell className={cn(row.rate > 0.25 ? 'text-success' : 'text-warning')}>{(row.rate * 100).toFixed(1)}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security">
          <div className="grid lg:grid-cols-3 gap-6">
            <Card className="border-destructive/20">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-destructive">Alertas de Fraude Ativos</CardTitle>
                <Badge variant="destructive">{adminStats.fraudAlerts}</Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { type: 'Perfil duplicado', severity: 'Alta', account: 'user_789', time: 'Há 15 min' },
                    { type: 'Comprovativo suspeito', severity: 'Média', account: 'deal_456', time: 'Há 1 hora' },
                    { type: 'Login atípico', severity: 'Baixa', account: 'user_123', time: 'Há 3 horas' },
                  ].map((alert, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{alert.type}</p>
                        <p className="text-body-sm text-muted-foreground">{alert.account} • {alert.time}</p>
                      </div>
                      <Badge variant={alert.severity === 'Alta' ? 'destructive' : alert.severity === 'Média' ? 'warning' : 'info'}>{alert.severity}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-warning/20">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-warning">Contas Suspeitas</CardTitle>
                <Badge variant="warning">{adminStats.suspiciousAccounts}</Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { reason: 'Múltiplos IPs', account: 'comp_abc', action: 'Sob revisão' },
                    { reason: 'KYC inconsistente', account: 'comp_xyz', action: 'Documentos pedidos' },
                    { reason: 'Padrão de spam', account: 'user_def', action: 'Suspensa' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{item.reason}</p>
                        <p className="text-body-sm text-muted-foreground">{item.account}</p>
                      </div>
                      <Badge variant="outline">{item.action}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Disputas Abertas</CardTitle>
                <Badge variant="info">{adminStats.openDisputes}</Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { deal: 'AFR-2024-089', reason: 'Qualidade produto', status: 'Mediação' },
                    { deal: 'AFR-2024-156', reason: 'Atraso entrega', status: 'Evidência' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Deal {item.deal}</p>
                        <p className="text-body-sm text-muted-foreground">{item.reason}</p>
                      </div>
                      <Badge variant="secondary">{item.status}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

          <Card>
            <CardHeader>
              <CardTitle>KYC Pendentes</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-h-[400px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Empresa</TableHead>
                      <TableHead>País</TableHead>
                      <TableHead>Nível Alvo</TableHead>
                      <TableHead>Documentos</TableHead>
                      <TableHead>Dias Pendente</TableHead>
                      <TableHead>Revisor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { company: 'AgroTech Quénia', country: 'KE', level: 3, docs: 3, days: 5, reviewer: '—' },
                      { company: 'MineralEx Angola', country: 'AO', level: 4, docs: 2, days: 12, reviewer: 'Maria S.' },
                      { company: 'LogiConnect ZA', country: 'ZA', level: 3, docs: 4, days: 3, reviewer: '—' },
                      { company: 'FinanceHub GH', country: 'GH', level: 2, docs: 1, days: 1, reviewer: '—' },
                    ].map((row, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{row.company}</TableCell>
                        <TableCell>{row.country}</TableCell>
                        <TableCell><Badge variant={`verification${row.level}` as any}>Nível {row.level}</Badge></TableCell>
                        <TableCell>{row.docs} submetidos</TableCell>
                        <TableCell className={cn(row.days > 7 ? 'text-destructive' : row.days > 3 ? 'text-warning' : 'text-success')}>{row.days} dias</TableCell>
                        <TableCell>{row.reviewer}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
        </TabsContent>

        <TabsContent value="infra">
          <div className="grid lg:grid-cols-4 gap-4">
            <KPICard label="API Latency (P95)" value={`${adminStats.apiLatencyP95}ms`} icon={Activity} color={adminStats.apiLatencyP95 > 200 ? 'destructive' : adminStats.apiLatencyP95 > 100 ? 'warning' : 'success'} change={adminStats.apiLatencyP95 > 200 ? 'Acima do limite' : 'Dentro do SLA'} />
            <KPICard label="Error Rate" value={`${(adminStats.errorRate * 100).toFixed(2)}%`} icon={AlertTriangle} color={adminStats.errorRate > 0.01 ? 'destructive' : adminStats.errorRate > 0.005 ? 'warning' : 'success'} />
            <KPICard label="Edge Invocations" value={formatNumber(adminStats.edgeInvocations)} icon={Globe} color="info" />
            <KPICard label="DB Connections" value={adminStats.dbConnections} icon={Database} color={adminStats.dbConnections > 80 ? 'destructive' : 'success'} />
            <KPICard label="Cache Hit Rate" value={`${(adminStats.cacheHitRate * 100).toFixed(1)}%`} icon={Shield} color={adminStats.cacheHitRate > 0.9 ? 'success' : 'warning'} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>System Health - Tempo Real</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium">Edge Functions</h4>
                  <div className="space-y-2">
                    {[
                      { name: 'platform-ai', status: 'healthy', invocations: 1247, avgLatency: 234 },
                      { name: 'matchmaking', status: 'healthy', invocations: 892, avgLatency: 156 },
                      { name: 'notifications', status: 'warning', invocations: 3421, avgLatency: 89 },
                      { name: 'blog-autopublish', status: 'healthy', invocations: 2, avgLatency: 1200 },
                    ].map((fn) => (
                      <div key={fn.name} className="flex items-center justify-between p-2 border rounded">
                        <span className="font-mono text-sm">{fn.name}</span>
                        <div className="flex items-center gap-2 text-body-sm">
                          <span className={cn('w-2 h-2 rounded-full', fn.status === 'healthy' ? 'bg-success' : 'bg-warning')} />
                          <span>{fn.invocations} inv • {fn.avgLatency}ms</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">Webhooks</h4>
                  <div className="space-y-2">
                    {[
                      { name: 'Stripe', status: 'healthy', success: 99.8, failed: 2 },
                      { name: 'Flutterwave', status: 'healthy', success: 99.5, failed: 5 },
                      { name: 'WhatsApp', status: 'healthy', success: 99.9, failed: 0 },
                      { name: 'Email (SendGrid)', status: 'healthy', success: 99.7, failed: 3 },
                    ].map((wh) => (
                      <div key={wh.name} className="flex items-center justify-between p-2 border rounded">
                        <span className="font-mono text-sm">{wh.name}</span>
                        <div className="flex items-center gap-2 text-body-sm">
                          <span className={cn('w-2 h-2 rounded-full', wh.status === 'healthy' ? 'bg-success' : 'bg-destructive')} />
                          <span>{wh.success}% • {wh.failed} falharam</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">Audit Log Recente</h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {[
                      { admin: 'admin_1', action: 'Suspend user', target: 'user_789', time: 'Há 5 min' },
                      { admin: 'admin_2', action: 'Approve KYC', target: 'comp_abc', time: 'Há 12 min' },
                      { admin: 'admin_1', action: 'Change plan', target: 'comp_xyz', time: 'Há 28 min' },
                      { admin: 'admin_3', action: 'Resolve dispute', target: 'deal_456', time: 'Há 1 hora' },
                    ].map((log, i) => (
                      <div key={i} className="text-body-xs text-muted-foreground p-2 border rounded bg-muted/50">
                        <span className="font-medium text-foreground">{log.admin}</span> {log.action} <span className="font-mono">{log.target}</span> • {log.time}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}