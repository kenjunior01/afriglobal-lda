import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { formatCurrency, formatNumber } from '@afriglobal/ui/lib/utils';
import { MapPin, TrendingUp, Globe, Package, DollarSign } from 'lucide-react';
import { MapWidget, CorridorWidget, RegionalStatsWidget, KPICard, ChartCard } from '@/components/widgets';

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

const demoCorridors = [
  { from: 'Maputo (MZ)', to: 'Joanesburgo (ZA)', fromCoords: [-25.9692, 32.5732] as [number, number], toCoords: [-26.2041, 28.0473] as [number, number], volume: 45000, time: '2-3 dias', cost: 0.12, reliability: 92, modes: 'Rodoviário/Ferroviário', status: 'operational' as const },
  { from: 'Beira (MZ)', to: 'Harare (ZW)', fromCoords: [-19.8333, 34.8500] as [number, number], toCoords: [-17.8292, 31.0522] as [number, number], volume: 28000, time: '4 dias', cost: 0.15, reliability: 88, modes: 'Rodoviário', status: 'operational' as const },
  { from: 'Nacala (MZ)', to: 'Lilongwe (MW)', fromCoords: [-14.5428, 40.6728] as [number, number], toCoords: [-13.9833, 33.7833] as [number, number], volume: 18000, time: '5 dias', cost: 0.18, reliability: 85, modes: 'Ferroviário/Rodoviário', status: 'partial' as const },
  { from: 'Mombasa (KE)', to: 'Kampala (UG)', fromCoords: [-4.0435, 39.6682] as [number, number], toCoords: [0.3476, 32.5825] as [number, number], volume: 62000, time: '4 dias', cost: 0.14, reliability: 90, modes: 'Ferroviário/Rodoviário', status: 'operational' as const },
  { from: 'Lagos (NG)', to: 'Kano (NG)', fromCoords: [6.5244, 3.3792] as [number, number], toCoords: [12.0022, 8.5919] as [number, number], volume: 38000, time: '3 dias', cost: 0.11, reliability: 87, modes: 'Rodoviário/Ferroviário', status: 'operational' as const },
  { from: 'Tema (GH)', to: 'Ouagadougou (BF)', fromCoords: [5.6698, -0.0166] as [number, number], toCoords: [12.3714, -1.5197] as [number, number], volume: 22000, time: '6 dias', cost: 0.22, reliability: 82, modes: 'Rodoviário', status: 'operational' as const },
  { from: 'Dar es Salaam (TZ)', to: 'Lusaka (ZM)', fromCoords: [-6.7924, 39.2083] as [number, number], toCoords: [-15.3875, 28.3228] as [number, number], volume: 15000, time: '7 dias', cost: 0.19, reliability: 78, modes: 'Ferroviário (TAZARA)', status: 'maintenance' as const },
  { from: 'Cairo (EG)', to: 'Nairóbi (KE)', fromCoords: [30.0444, 31.2357] as [number, number], toCoords: [-1.2921, 36.8219] as [number, number], volume: 35000, time: '5 dias', cost: 0.16, reliability: 89, modes: 'Aéreo/Marítimo', status: 'operational' as const },
];

const regionalVolumeStats = [
  { code: 'MZ', name: 'Moçambique', value: 125000, change: 12, unit: 'ton', color: '#10b981' },
  { code: 'ZA', name: 'África do Sul', value: 285000, change: 8, unit: 'ton', color: '#3b82f6' },
  { code: 'KE', name: 'Quénia', value: 98000, change: 15, unit: 'ton', color: '#f59e0b' },
  { code: 'NG', name: 'Nigéria', value: 156000, change: 5, unit: 'ton', color: '#8b5cf6' },
  { code: 'EG', name: 'Egito', value: 134000, change: 7, unit: 'ton', color: '#ec4899' },
  { code: 'GH', name: 'Gana', value: 67000, change: 10, unit: 'ton', color: '#06b6d4' },
];

const regionalValueStats = [
  { code: 'MZ', name: 'Moçambique', value: 1250000, change: 12, unit: 'USD', color: '#10b981' },
  { code: 'ZA', name: 'África do Sul', value: 2850000, change: 8, unit: 'USD', color: '#3b82f6' },
  { code: 'KE', name: 'Quénia', value: 980000, change: 15, unit: 'USD', color: '#f59e0b' },
  { code: 'NG', name: 'Nigéria', value: 1560000, change: 5, unit: 'USD', color: '#8b5cf6' },
];

const countryCorridors = {
  'MZ': demoCorridors.filter(c => c.from.includes('MZ') || c.to.includes('MZ')),
  'ZA': demoCorridors.filter(c => c.from.includes('ZA') || c.to.includes('ZA')),
  'KE': demoCorridors.filter(c => c.from.includes('KE') || c.to.includes('KE')),
  'NG': demoCorridors.filter(c => c.from.includes('NG') || c.to.includes('NG')),
  'GH': demoCorridors.filter(c => c.from.includes('GH') || c.to.includes('GH')),
  'EG': demoCorridors.filter(c => c.from.includes('EG') || c.to.includes('EG')),
};

export function MapPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'corridors' | 'countries' | 'analytics'>('overview');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [mapView, setMapView] = useState<string>('volume');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Mapa Regional</h1>
          <p className="text-body text-muted-foreground">Visualize oportunidades, corredores logísticos e atividade por país africano</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={mapView} onValueChange={setMapView}>
            <SelectTrigger className="w-[180px]"><SelectValue placeholder="Visualização" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="volume">Volume de Oportunidades</SelectItem>
              <SelectItem value="value">Valor Transaccionado</SelectItem>
              <SelectItem value="corridors">Corredores Logísticos</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Países Cobertos"
          value={africanCountries.length}
          change="54 países africanos"
          changeType="positive"
          icon={<Globe className="h-5 w-5" />}
          color="primary"
        />
        <KPICard
          label="Corredores Ativos"
          value={demoCorridors.filter(c => c.status === 'operational').length}
          change={`${demoCorridors.filter(c => c.status !== 'operational').length} em manutenção`}
          changeType="neutral"
          icon={<Package className="h-5 w-5" />}
          color="success"
        />
        <KPICard
          label="Volume Total"
          value={`${formatNumber(africanCountries.reduce((sum, c) => sum + c.value, 0) / 1000)}k ton`}
          change="Últimos 30 dias"
          changeType="positive"
          icon={<TrendingUp className="h-5 w-5" />}
          color="info"
        />
        <KPICard
          label="Valor Total"
          value={`${formatCurrency(regionalValueStats.reduce((sum, c) => sum + c.value, 0) / 1000000)}M USD`}
          change="Pipeline ativo"
          changeType="positive"
          icon={<DollarSign className="h-5 w-5" />}
          color="success"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="corridors">Corredores</TabsTrigger>
          <TabsTrigger value="countries">Por País</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <MapWidget
                title={mapView === 'volume' ? 'Volume de Oportunidades' : mapView === 'value' ? 'Valor Transaccionado (USD)' : 'Corredores Logísticos'}
                subtitle={mapView === 'volume' ? 'Volume de oportunidades por país africano' : mapView === 'value' ? 'Valor total transaccionado por país' : 'Principais corredores logísticos intra-africanos'}
                regions={mapView === 'volume' ? africanCountries : mapView === 'value' ? regionalValueStats.map(r => ({ code: r.code, name: r.name, center: africanCountries.find(c => c.code === r.code)!.center, value: r.value })) : africanCountries}
                height="h-[500px]"
              />
            </div>
            <div className="space-y-6">
              <RegionalStatsWidget
                title={mapView === 'volume' ? 'Top Volume' : mapView === 'value' ? 'Top Valor' : 'Top Corredores'}
                subtitle={mapView === 'volume' ? 'Países com maior volume de oportunidades' : mapView === 'value' ? 'Países com maior valor transaccionado' : 'Corredores com maior fluxo'}
                stats={mapView === 'volume' ? regionalVolumeStats : mapView === 'value' ? regionalValueStats : demoCorridors.slice(0, 4).map(c => ({ code: c.from.split(' ')[0].replace('(', '').replace(')', ''), name: `${c.from} → ${c.to}`, value: c.volume, change: 0, unit: 'ton', color: '#10b981' }))}
                className=""
              />
             
              {/* Legend */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-heading-sm">Legenda</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-primary/30 border border-primary" />
                      <span className="text-body-sm">Alta atividade (&gt;100k)</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-primary/15 border border-primary/50" />
                      <span className="text-body-sm">Atividade média (50k-100k)</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-muted border border-muted-foreground/30" />
                      <span className="text-body-sm">Baixa atividade (&lt;50k)</span>
                    </div>
                    {mapView === 'corridors' && (
                      <>
                        <div className="flex items-center gap-3 pt-2 border-t">
                          <div className="w-8 h-1 rounded bg-success" />
                          <span className="text-body-sm">Corredor operacional</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-1 rounded bg-warning" />
                          <span className="text-body-sm">Corredor parcial</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-1 rounded bg-destructive" style={{ borderDasharray: '4 2' } as React.CSSProperties} />
                          <span className="text-body-sm">Em manutenção</span>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="corridors">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <CorridorWidget
                corridors={demoCorridors}
                height="h-[500px]"
              />
            </div>
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Ranking de Corredores</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="max-h-[450px]">
                    <div className="space-y-3">
                      {demoCorridors
                        .sort((a, b) => b.volume - a.volume)
                        .map((corridor, index) => (
                          <div key={`${corridor.from}-${corridor.to}`} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                            <div className="flex items-center gap-3">
                              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">{index + 1}</span>
                              <div>
                                <p className="font-medium text-sm">{corridor.from}</p>
                                <p className="text-body-xs text-muted-foreground">{corridor.to}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">{formatNumber(corridor.volume / 1000)}k ton</p>
                              <p className="text-body-xs text-muted-foreground">{corridor.time}</p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="countries">
          <div className="grid lg:grid-cols-3 gap-6">
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Selecionar País</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                    <SelectTrigger className="w-full mb-4"><SelectValue placeholder="Selecione um país..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Visão Geral - Todos os Países</SelectItem>
                      {africanCountries.map((c) => <SelectItem key={c.code} value={c.code}>{c.name} ({c.code})</SelectItem>)}
                    </SelectContent>
                  </Select>
                  
                  {selectedCountry === 'all' ? (
                    <div className="space-y-3">
                      {africanCountries.map((country) => (
                        <div key={country.code} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer" onClick={() => setSelectedCountry(country.code)}>
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-lg">{country.code}</span>
                            <span className="text-body-sm text-muted-foreground">{country.name}</span>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{formatNumber(country.value / 1000)}k</p>
                            <p className="text-body-xs text-muted-foreground">ton</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {(() => {
                        const country = africanCountries.find(c => c.code === selectedCountry);
                        const corridors = countryCorridors[selectedCountry as keyof typeof countryCorridors] || [];
                        if (!country) return null;
                        return (
                          <>
                            <div className="text-center p-4">
                              <span className="text-4xl font-bold text-primary">{country.code}</span>
                              <p className="text-body text-muted-foreground mt-1">{country.name}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="p-3 bg-muted/50 rounded-lg">
                                <p className="text-body-xs text-muted-foreground">Volume</p>
                                <p className="font-bold text-2xl">{formatNumber(country.value / 1000)}k ton</p>
                              </div>
                              <div className="p-3 bg-muted/50 rounded-lg">
                                <p className="text-body-xs text-muted-foreground">Corredores</p>
                                <p className="font-bold text-2xl">{corridors.length}</p>
                              </div>
                            </div>
                            <div className="pt-2 border-t">
                              <h4 className="font-medium mb-2">Corredores Conectados</h4>
                              <div className="space-y-2">
                                {corridors.length > 0 ? corridors.map(c => (
                                  <div key={`${c.from}-${c.to}`} className="flex items-center justify-between p-2 border rounded">
                                    <div className="flex items-center gap-2">
                                      <MapPin className="h-4 w-4 text-primary" />
                                      <span className="text-body-sm">{c.from.split(' ')[0]} → {c.to.split(' ')[0]}</span>
                                    </div>
                                    <Badge variant={c.status === 'operational' ? 'success' : c.status === 'partial' ? 'warning' : 'destructive'}>{c.volume / 1000}k ton</Badge>
                                  </div>
                                )) : (
                                  <p className="text-body text-muted-foreground text-center py-4">Nenhum corredor principal</p>
                                )}
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-2">
              {selectedCountry === 'all' ? (
                <MapWidget
                  title="Todos os Países"
                  subtitle="Clique num país à esquerda para ver detalhes"
                  regions={africanCountries}
                  height="h-[500px]"
                />
              ) : (
                <MapWidget
                  title={africanCountries.find(c => c.code === selectedCountry)?.name || 'País'}
                  subtitle="Corredores e conexões deste país"
                  regions={africanCountries.filter(c => c.code === selectedCountry || countryCorridors[selectedCountry as keyof typeof countryCorridors]?.some(corr => corr.from.includes(c.code) || corr.to.includes(c.code)))}
                  height="h-[500px]"
                />
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Volume vs Valor por País</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartCard title="" subtitle="" height="h-[400px]">
                  <div className="h-full flex items-end justify-around gap-1 w-full">
                    {africanCountries
                      .sort((a, b) => b.value - a.value)
                      .slice(0, 10)
                      .map((country) => {
                        const valueData = regionalValueStats.find(v => v.code === country.code);
                        const maxVal = Math.max(...africanCountries.map(c => c.value));
                        const maxValue = Math.max(...regionalValueStats.map(v => v.value));
                        return (
                          <div key={country.code} className="flex flex-col items-center flex-1 min-w-[50px]">
                            <div className="flex flex-col items-center w-full h-64 justify-end gap-1">
                              <div 
                                className="w-full bg-primary/10 rounded-t transition-all hover:bg-primary/20" 
                                style={{ height: `${(country.value / maxVal) * 80}%` }}
                                title={`Volume: ${formatNumber(country.value)} ton`}
                              />
                              <div 
                                className="w-full bg-success/10 rounded-t transition-all hover:bg-success/20" 
                                style={{ height: valueData ? `${(valueData.value / maxValue) * 80}%` : '0%' }}
                                title={`Valor: ${formatCurrency(valueData?.value || 0)}`}
                              />
                            </div>
                            <span className="font-medium text-xs mt-1 text-center">{country.code}</span>
                          </div>
                        );
                      })}
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-4 text-body-sm">
                    <div className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-primary/30" /> Volume</div>
                    <div className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-success/30" /> Valor (USD)</div>
                  </div>
                </ChartCard>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Eficiência dos Corredores</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartCard title="" subtitle="" height="h-[400px]">
                  <div className="h-full flex items-end justify-around gap-2 w-full">
                    {demoCorridors
                      .sort((a, b) => b.reliability - a.reliability)
                      .map((corridor) => (
                        <div key={`${corridor.from}-${corridor.to}`} className="flex flex-col items-center flex-1">
                          <div 
                            className="w-full bg-primary/10 rounded-t transition-all" 
                            style={{ height: `${(corridor.reliability / 100) * 100}%` }}
                            title={`${corridor.reliability}% fiabilidade`}
                          />
                          <span className="text-body-xs text-muted-foreground mt-1 text-center max-w-[80px] truncate">
                            {corridor.from.split(' ')[0]}→{corridor.to.split(' ')[0]}
                          </span>
                          <span className="font-medium text-xs text-center">{corridor.reliability}%</span>
                        </div>
                      ))}
                  </div>
                  <p className="text-body-sm text-muted-foreground text-center mt-4">Fiabilidade dos corredores logísticos (%)</p>
                </ChartCard>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Custo por Tonelada por Corredor</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartCard title="" subtitle="" height="h-[300px]">
                  <div className="h-full flex items-end justify-around gap-2 w-full">
                    {demoCorridors
                      .sort((a, b) => a.cost - b.cost)
                      .map((corridor) => (
                        <div key={`${corridor.from}-${corridor.to}`} className="flex flex-col items-center flex-1">
                          <div 
                            className="w-full bg-warning/10 rounded-t transition-all" 
                            style={{ height: `${(corridor.cost / 0.22) * 100}%` }}
                            title={`${formatCurrency(corridor.cost)}/ton`}
                          />
                          <span className="text-body-xs text-muted-foreground mt-1 text-center max-w-[80px] truncate">
                            {corridor.from.split(' ')[0]}→{corridor.to.split(' ')[0]}
                          </span>
                          <span className="font-medium text-xs text-center">{formatCurrency(corridor.cost)}</span>
                        </div>
                      ))}
                  </div>
                  <p className="text-body-sm text-muted-foreground text-center mt-4">Custo por tonelada (USD)</p>
                </ChartCard>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tempo de Trânsito</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartCard title="" subtitle="" height="h-[300px]">
                  <div className="h-full flex items-end justify-around gap-2 w-full">
                    {demoCorridors
                      .sort((a, b) => parseInt(a.time) - parseInt(b.time))
                      .map((corridor) => {
                        const days = parseInt(corridor.time);
                        return (
                          <div key={`${corridor.from}-${corridor.to}`} className="flex flex-col items-center flex-1">
                            <div 
                              className="w-full bg-info/10 rounded-t transition-all" 
                              style={{ height: `${(days / 7) * 100}%` }}
                              title={`${corridor.time}`}
                            />
                            <span className="text-body-xs text-muted-foreground mt-1 text-center max-w-[80px] truncate">
                              {corridor.from.split(' ')[0]}→{corridor.to.split(' ')[0]}
                            </span>
                            <span className="font-medium text-xs text-center">{corridor.time}</span>
                          </div>
                        );
                      })}
                  </div>
                  <p className="text-body-sm text-muted-foreground text-center mt-4">Tempo médio de trânsito (dias)</p>
                </ChartCard>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}