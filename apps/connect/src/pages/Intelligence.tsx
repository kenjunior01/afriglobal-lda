import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@afriglobal/ui/components/ui/Table';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { cn, formatCurrency, formatNumber, formatRelativeTime } from '@afriglobal/ui/lib/utils';
import { TrendingUp, DollarSign, Package, Users, AlertTriangle, Download } from 'lucide-react';
import { KPICard, ChartCard, MapWidget, RegionalStatsWidget, CorridorWidget } from '@/components/widgets';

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

// Demo corridors for map
const demoCorridors = [
  { from: 'Maputo (MZ)', to: 'Joanesburgo (ZA)', fromCoords: [-25.9692, 32.5732] as [number, number], toCoords: [-26.2041, 28.0473] as [number, number], volume: 45000, time: '2-3 dias', cost: 0.12, reliability: 92, modes: 'Rodoviário/Ferroviário', status: 'operational' as const },
  { from: 'Beira (MZ)', to: 'Harare (ZW)', fromCoords: [-19.8333, 34.8500] as [number, number], toCoords: [-17.8292, 31.0522] as [number, number], volume: 28000, time: '4 dias', cost: 0.15, reliability: 88, modes: 'Rodoviário', status: 'operational' as const },
  { from: 'Nacala (MZ)', to: 'Lilongwe (MW)', fromCoords: [-14.5428, 40.6728] as [number, number], toCoords: [-13.9833, 33.7833] as [number, number], volume: 18000, time: '5 dias', cost: 0.18, reliability: 85, modes: 'Ferroviário/Rodoviário', status: 'partial' as const },
  { from: 'Mombasa (KE)', to: 'Kampala (UG)', fromCoords: [-4.0435, 39.6682] as [number, number], toCoords: [0.3476, 32.5825] as [number, number], volume: 62000, time: '4 dias', cost: 0.14, reliability: 90, modes: 'Ferroviário/Rodoviário', status: 'operational' as const },
  { from: 'Lagos (NG)', to: 'Kano (NG)', fromCoords: [6.5244, 3.3792] as [number, number], toCoords: [12.0022, 8.5919] as [number, number], volume: 38000, time: '3 dias', cost: 0.11, reliability: 87, modes: 'Rodoviário/Ferroviário', status: 'operational' as const },
];

// Regional stats for intelligence
const intelligenceRegionalStats = [
  { code: 'MZ', name: 'Moçambique', value: 1250000, change: 12, unit: 'USD/mês', color: '#10b981' },
  { code: 'ZA', name: 'África do Sul', value: 2850000, change: 8, unit: 'USD/mês', color: '#3b82f6' },
  { code: 'KE', name: 'Quénia', value: 980000, change: 15, unit: 'USD/mês', color: '#f59e0b' },
  { code: 'NG', name: 'Nigéria', value: 1560000, change: 5, unit: 'USD/mês', color: '#8b5cf6' },
];

export function Intelligence() {
  const [selectedCountry, setSelectedCountry] = useState('MZ');
  const [selectedSector, setSelectedSector] = useState('agriculture');
  const [dateRange, setDateRange] = useState('30d');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Intelligence de Mercado</h1>
          <p className="text-body text-muted-foreground">Tendências, preços, regulamentos e oportunidades por país e setor</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Select value={selectedCountry} onValueChange={setSelectedCountry}>
            <SelectTrigger className="w-[200px]"><SelectValue placeholder="País" /></SelectTrigger>
            <SelectContent>
              {countries.map((c) => <SelectItem key={c.code} value={c.code}>{c.name} ({c.code})</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={selectedSector} onValueChange={setSelectedSector}>
            <SelectTrigger className="w-[250px]"><SelectValue placeholder="Setor" /></SelectTrigger>
            <SelectContent>
              {sectors.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="Período" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 dias</SelectItem>
              <SelectItem value="30d">30 dias</SelectItem>
              <SelectItem value="90d">90 dias</SelectItem>
              <SelectItem value="1y">1 ano</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline"><Download className="h-4 w-4 mr-2" />Exportar</Button>
        </div>
      </div>

      {/* KPI Cards with new widget */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Volume Transaccionado"
          value="1.2M ton"
          change="+18% vs período anterior"
          changeType="positive"
          icon={<Package className="h-5 w-5" />}
          color="primary"
          subtitle="Agricultura lidera com 450k ton"
        />
        <KPICard
          label="Valor Total (USD)"
          value="$45.2M"
          change="+22% YoY"
          changeType="positive"
          icon={<DollarSign className="h-5 w-5" />}
          color="success"
          subtitle="Mineração contribui $18.9M"
        />
        <KPICard
          label="Compradores Ativos"
          value={342}
          change="-5% vs mês anterior"
          changeType="negative"
          icon={<Users className="h-5 w-5" />}
          color="warning"
          subtitle="Quénia e Gana em crescimento"
        />
        <KPICard
          label="Alertas Regulatórios"
          value={7}
          change="3 críticos"
          changeType="negative"
          icon={<AlertTriangle className="h-5 w-5" />}
          color="destructive"
          subtitle="Quénia e Nigéria com prazos urgentes"
        />
      </div>

      {/* Map & Regional Stats */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MapWidget
            title="Intelligence Regional"
            subtitle="Volume de oportunidades e valor transaccionado por país"
            regions={africanCountries}
            height="h-[300px]"
          />
        </div>
        <div>
          <RegionalStatsWidget
            title="Valor Transaccionado por País"
            subtitle="Top 4 países (últimos 30 dias)"
            stats={intelligenceRegionalStats}
            className=""
          />
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="trends">Tendências</TabsTrigger>
          <TabsTrigger value="corridors">Corredores</TabsTrigger>
          <TabsTrigger value="financing">Financiamento</TabsTrigger>
          <TabsTrigger value="regulations">Regulamentos</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Oportunidades por Setor</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Setor</TableHead>
                        <TableHead>Oportunidades</TableHead>
                        <TableHead>Volume (ton)</TableHead>
                        <TableHead>Valor (USD)</TableHead>
                        <TableHead>Crescimento</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { sector: 'Agricultura', ops: 145, volume: 450000, value: 12500000, growth: 22 },
                        { sector: 'Mineração', ops: 67, volume: 890000, value: 18900000, growth: 15 },
                        { sector: 'Logística', ops: 89, volume: 120000, value: 8700000, growth: 31 },
                        { sector: 'Tecnologia', ops: 123, volume: 0, value: 22000000, growth: 45 },
                        { sector: 'Energia', ops: 34, volume: 56000, value: 15600000, growth: 18 },
                        { sector: 'Manufatura', ops: 78, volume: 230000, value: 9800000, growth: 12 },
                      ].map((row) => (
                        <TableRow key={row.sector}>
                          <TableCell className="font-medium">{row.sector}</TableCell>
                          <TableCell>{formatNumber(row.ops)}</TableCell>
                          <TableCell>{formatNumber(row.volume)}</TableCell>
                          <TableCell>{formatCurrency(row.value)}</TableCell>
                          <TableCell className={cn(row.growth > 20 ? 'text-success' : row.growth > 10 ? 'text-warning' : 'text-muted-foreground')}>
                            <TrendingUp className="h-3 w-3 inline mr-1" />{row.growth}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Principais Importadores/Exportadores</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Empresa</TableHead>
                        <TableHead>País</TableHead>
                        <TableHead>Papel</TableHead>
                        <TableHead>Setor</TableHead>
                        <TableHead>Volume Anual</TableHead>
                        <TableHead>Deals</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { company: 'AgroExport Moçambique', country: 'MZ', role: 'Exportador', sector: 'Agricultura', volume: 120000, deals: 23 },
                        { company: 'East Africa Traders', country: 'KE', role: 'Importador', sector: 'Agricultura', volume: 98000, deals: 18 },
                        { company: 'MineralEx Angola', country: 'AO', role: 'Exportador', sector: 'Mineração', volume: 450000, deals: 12 },
                        { company: 'LogiConnect ZA', country: 'ZA', role: 'Logística', sector: 'Logística', volume: 78000, deals: 31 },
                        { company: 'FinanceHub GH', country: 'GH', role: 'Investidor', sector: 'Tecnologia', volume: 0, deals: 8 },
                      ].map((row) => (
                        <TableRow key={row.company}>
                          <TableCell className="font-medium">{row.company}</TableCell>
                          <TableCell>{row.country}</TableCell>
                          <TableCell><Badge variant={row.role === 'Exportador' ? 'success' : row.role === 'Importador' ? 'destructive' : row.role === 'Logística' ? 'info' : 'warning'}>{row.role}</Badge></TableCell>
                          <TableCell>{row.sector}</TableCell>
                          <TableCell>{formatNumber(row.volume)}</TableCell>
                          <TableCell>{row.deals}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Evolução de Preços - Milho (USD/ton)</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartCard title="" subtitle="" height="h-64">
                  <div className="h-full flex items-end justify-around gap-2 w-full">
                    {[
                      { month: 'Jan', price: 280 },
                      { month: 'Fev', price: 295 },
                      { month: 'Mar', price: 310 },
                      { month: 'Abr', price: 298 },
                      { month: 'Mai', price: 285 },
                      { month: 'Jun', price: 275 },
                      { month: 'Jul', price: 282 },
                      { month: 'Ago', price: 295 },
                      { month: 'Set', price: 310 },
                      { month: 'Out', price: 325 },
                      { month: 'Nov', price: 318 },
                      { month: 'Dez', price: 305 },
                    ].map((d) => (
                      <div key={d.month} className="flex flex-col items-center flex-1">
                        <div className="w-full bg-primary/10 rounded-t" style={{ height: `${((d.price - 270) / 60) * 100}%` }} />
                        <span className="text-body-xs text-muted-foreground mt-1">{d.month}</span>
                        <span className="font-medium">{d.price}</span>
                      </div>
                    ))}
                  </div>
                </ChartCard>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Volume por Corredor Logístico</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Corredor</TableHead>
                        <TableHead>Volume (ton/mês)</TableHead>
                        <TableHead>Tempo Médio (dias)</TableHead>
                        <TableHead>Custo $/ton</TableHead>
                        <TableHead>Fiabilidade</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { corridor: 'Maputo → Joanesburgo', volume: 45000, time: 3, cost: 0.12, reliability: 92 },
                        { corridor: 'Beira → Harare', volume: 28000, time: 4, cost: 0.15, reliability: 88 },
                        { corridor: 'Nacala → Lilongwe', volume: 18000, time: 5, cost: 0.18, reliability: 85 },
                        { corridor: 'Mombasa → Kampala', volume: 62000, time: 4, cost: 0.14, reliability: 90 },
                        { corridor: 'Tema → Ouagadougou', volume: 22000, time: 6, cost: 0.22, reliability: 82 },
                        { corridor: 'Lagos → Kano', volume: 38000, time: 3, cost: 0.11, reliability: 87 },
                      ].map((row) => (
                        <TableRow key={row.corridor}>
                          <TableCell className="font-medium">{row.corridor}</TableCell>
                          <TableCell>{formatNumber(row.volume)}</TableCell>
                          <TableCell>{row.time} dias</TableCell>
                          <TableCell>{formatCurrency(row.cost)}/ton</TableCell>
                          <TableCell className={cn(row.reliability > 90 ? 'text-success' : row.reliability > 85 ? 'text-warning' : 'text-destructive')}>{row.reliability}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="corridors">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Corredores Logísticos Ativos</CardTitle>
              </CardHeader>
              <CardContent>
                <CorridorWidget
                  corridors={demoCorridors}
                  height="h-[400px]"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Detalhes dos Corredores</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Origem</TableHead>
                        <TableHead>Destino</TableHead>
                        <TableHead>Modos</TableHead>
                        <TableHead>Freq.</TableHead>
                        <TableHead>Tempo</TableHead>
                        <TableHead>Custo/kg</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { from: 'Maputo (MZ)', to: 'Joanesburgo (ZA)', modes: 'Rodoviário/Ferroviário', freq: 'Diária', time: '2-3 dias', cost: 0.12, status: 'Operacional' },
                        { from: 'Beira (MZ)', to: 'Harare (ZW)', modes: 'Rodoviário', freq: '3x/semana', time: '4 dias', cost: 0.15, status: 'Operacional' },
                        { from: 'Nacala (MZ)', to: 'Lilongwe (MW)', modes: 'Ferroviário/Rodoviário', freq: '2x/semana', time: '5 dias', cost: 0.18, status: 'Parcial' },
                        { from: 'Mombasa (KE)', to: 'Kampala (UG)', modes: 'Ferroviário/Rodoviário', freq: 'Diária', time: '4 dias', cost: 0.14, status: 'Operacional' },
                        { from: 'Tema (GH)', to: 'Ouagadougou (BF)', modes: 'Rodoviário', freq: 'Diária', time: '6 dias', cost: 0.22, status: 'Operacional' },
                        { from: 'Lagos (NG)', to: 'Kano (NG)', modes: 'Rodoviário/Ferroviário', freq: 'Diária', time: '3 dias', cost: 0.11, status: 'Operacional' },
                        { from: 'Dar es Salaam (TZ)', to: 'Lusaka (ZM)', modes: 'Ferroviário (TAZARA)', freq: 'Semanal', time: '7 dias', cost: 0.19, status: 'Manutenção' },
                      ].map((row) => (
                        <TableRow key={`${row.from}-${row.to}`}>
                          <TableCell className="font-medium">{row.from}</TableCell>
                          <TableCell>{row.to}</TableCell>
                          <TableCell>{row.modes}</TableCell>
                          <TableCell>{row.freq}</TableCell>
                          <TableCell>{row.time}</TableCell>
                          <TableCell>{formatCurrency(row.cost)}/kg</TableCell>
                          <TableCell><Badge variant={row.status === 'Operacional' ? 'success' : row.status === 'Parcial' ? 'warning' : 'destructive'}>{row.status}</Badge></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="financing">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Linhas de Crédito Disponíveis</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Instituição</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Valor Máx.</TableHead>
                        <TableHead>Taxa</TableHead>
                        <TableHead>Prazo</TableHead>
                        <TableHead>Países</TableHead>
                        <TableHead>Setores</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { inst: 'Afreximbank', type: 'Trade Finance', max: 50000000, rate: 6.5, term: '180 dias', countries: 'Todos AfCFTA', sectors: 'Agro, Mineração, Manufatura' },
                        { inst: 'Banco Africano de Desenvolvimento', type: 'Supply Chain Finance', max: 25000000, rate: 5.8, term: '1 ano', countries: 'SADC, EAC, ECOWAS', sectors: 'Infraestrutura, Energia' },
                        { inst: 'Standard Bank', type: 'Factoring', max: 10000000, rate: 8.2, term: '90 dias', countries: 'ZA, MZ, KE, GH, NG', sectors: 'Todos' },
                        { inst: 'Equity Bank', type: 'Trade Finance', max: 5000000, rate: 9.5, term: '120 dias', countries: 'KE, UG, RW, TZ', sectors: 'Agro, PME' },
                        { inst: 'BCI Moçambique', type: 'Carta de Crédito', max: 3000000, rate: 7.8, term: '180 dias', countries: 'MZ', sectors: 'Agro, Mineração' },
                      ].map((row) => (
                        <TableRow key={row.inst}>
                          <TableCell className="font-medium">{row.inst}</TableCell>
                          <TableCell><Badge variant="info">{row.type}</Badge></TableCell>
                          <TableCell>{formatCurrency(row.max)}</TableCell>
                          <TableCell>{row.rate}% a.a.</TableCell>
                          <TableCell>{row.term}</TableCell>
                          <TableCell className="max-w-[150px] truncate">{row.countries}</TableCell>
                          <TableCell className="max-w-[150px] truncate">{row.sectors}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fundos de Investimento / VCs Ativos</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fundo</TableHead>
                        <TableHead>Foco</TableHead>
                        <TableHead>Ticket Médio</TableHead>
                        <TableHead>Estágio</TableHead>
                        <TableHead>Geografia</TableHead>
                        <TableHead>Portfolio</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { fund: 'Volta Ventures', focus: 'Fintech, AgriTech, Logistics', ticket: 500000, stage: 'Seed-Series A', geo: 'África Austral/Leste', portfolio: 12 },
                        { fund: 'TLcom Capital', focus: 'Digital Commerce, Fintech', ticket: 1000000, stage: 'Series A-B', geo: 'África Subsaariana', portfolio: 18 },
                        { fund: 'Partech Africa', focus: 'Tech-enabled Services', ticket: 750000, stage: 'Seed-Series A', geo: 'Francófona + Anglófona', portfolio: 22 },
                        { fund: 'Novastar Ventures', focus: 'Essential Services', ticket: 600000, stage: 'Seed-Series A', geo: 'Leste + Oeste', portfolio: 15 },
                        { fund: 'Aruwa Capital', focus: 'Women-led, Gender Lens', ticket: 300000, stage: 'Early Growth', geo: 'Gana, Nigéria, Quénia', portfolio: 8 },
                      ].map((row) => (
                        <TableRow key={row.fund}>
                          <TableCell className="font-medium">{row.fund}</TableCell>
                          <TableCell className="max-w-[200px] truncate">{row.focus}</TableCell>
                          <TableCell>{formatCurrency(row.ticket)}</TableCell>
                          <TableCell>{row.stage}</TableCell>
                          <TableCell>{row.geo}</TableCell>
                          <TableCell>{row.portfolio} empresas</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="regulations">
          <Card>
            <CardHeader>
              <CardTitle>Alertas Regulatórios Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>País</TableHead>
                      <TableHead>Regulamento</TableHead>
                      <TableHead>Setores Afetados</TableHead>
                      <TableHead>Data Vigência</TableHead>
                      <TableHead>Severidade</TableHead>
                      <TableHead>Ação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { country: 'Zâmbia', regulation: 'Novo certificado fitossanitário obrigatório para grãos', sectors: 'Agricultura (milho, soja, trigo)', date: '2024-03-15', severity: 'Alta' },
                      { country: 'Quénia', regulation: 'e-TIMS obrigatório para todas as faturas B2B', sectors: 'Todos', date: '2024-01-01', severity: 'Crítica' },
                      { country: 'Gana', regulation: 'Certificado de origem AfCFTA digitalizado', sectors: 'Todos (exportação)', date: '2024-06-01', severity: 'Média' },
                      { country: 'África do Sul', regulation: 'Carbon Tax ajustada para 2024', sectors: 'Energia, Mineração, Manufatura', date: '2024-01-01', severity: 'Alta' },
                      { country: 'Nigéria', regulation: 'e-Invoicing obrigatório para faturamento >50M NGN', sectors: 'Todos', date: '2024-07-01', severity: 'Alta' },
                      { country: 'Moçambique', regulation: 'Licença de exportação agrícola simplificada', sectors: 'Agricultura', date: '2024-02-01', severity: 'Baixa (positiva)' },
                    ].map((row) => (
                      <TableRow key={`${row.country}-${row.regulation.slice(0,20)}`}>
                        <TableCell className="font-medium">{row.country}</TableCell>
                        <TableCell className="max-w-[250px] truncate">{row.regulation}</TableCell>
                        <TableCell className="max-w-[150px] truncate">{row.sectors}</TableCell>
                        <TableCell>{formatRelativeTime(row.date)}</TableCell>
                        <TableCell><Badge variant={row.severity === 'Crítica' ? 'destructive' : row.severity === 'Alta' ? 'warning' : row.severity === 'Média' ? 'info' : 'success'}>{row.severity}</Badge></TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">Ver detalhes</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Tarifas AfCFTA - Principais Produtos</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-h-[300px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produto (HS)</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Tarifa MFN</TableHead>
                      <TableHead>Tarifa AfCFTA</TableHead>
                      <TableHead>Poupança</TableHead>
                      <TableHead>Países Aplicáveis</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { hs: '1005.90', desc: 'Milho (exceto semente)', mfn: 10, afcfta: 0, saving: 100, countries: 'Todos AfCFTA' },
                      { hs: '0801.31', desc: 'Castanha de caju em bruto', mfn: 15, afcfta: 0, saving: 100, countries: 'Todos AfCFTA' },
                      { hs: '0901.11', desc: 'Café não torrado', mfn: 20, afcfta: 0, saving: 100, countries: 'Todos AfCFTA' },
                      { hs: '2601.11', desc: 'Minério de ferro não aglomerado', mfn: 5, afcfta: 0, saving: 100, countries: 'Todos AfCFTA' },
                      { hs: '2709.00', desc: 'Petróleo bruto', mfn: 0, afcfta: 0, saving: 0, countries: 'Todos AfCFTA' },
                      { hs: '0803.90', desc: 'Bananas (exceto plátanos)', mfn: 15, afcfta: 5, saving: 67, countries: 'Fase 1' },
                    ].map((row) => (
                      <TableRow key={row.hs}>
                        <TableCell className="font-mono font-medium">{row.hs}</TableCell>
                        <TableCell>{row.desc}</TableCell>
                        <TableCell>{row.mfn}%</TableCell>
                        <TableCell className="font-medium text-success">{row.afcfta}%</TableCell>
                        <TableCell className="text-success font-medium">{row.saving}%</TableCell>
                        <TableCell>{row.countries}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}