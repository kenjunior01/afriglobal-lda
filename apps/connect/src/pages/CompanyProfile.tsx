import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '@afriglobal/ui/components/ui/Avatar';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { Separator } from '@afriglobal/ui/components/ui/Separator';
import { cn, formatRelativeTime, formatNumber } from '@afriglobal/ui/lib/utils';
import { Building2, Globe, Package, DollarSign, Shield, Check, Star, MapPin, Phone, Mail, Globe as GlobeIcon, Users, TrendingUp, Award, Clock, ExternalLink, MessageSquare, ChevronRight, Share2, Download, Flag, MapPin as MapPinIcon, Plus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/hooks/useAuthStore';
import { toast } from 'sonner';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Label } from '@afriglobal/ui/components/ui/Label';

interface CompanyProfile {
  id: string;
  slug: string;
  name: string;
  legal_name: string;
  country_code: string;
  sector: string;
  size: string;
  description: string;
  website: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  logo_url: string;
  verification_level: number;
  certifications: string[];
  capacity: string;
  markets: string[];
  needs: string[];
  rating: number;
  total_deals: number;
  total_volume: number;
  created_at: string;
  products: Product[];
}

interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  unit: string;
  price_min: number;
  price_max: number;
  currency: string;
  images: string[];
}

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

const sizeLabels: Record<string, string> = {
  micro: 'Micro (1-9)',
  small: 'Pequena (10-49)',
  medium: 'Média (50-249)',
  large: 'Grande (250+)',
};

const countriesData: Record<string, string> = Object.fromEntries(countries.map(c => [c.code, c.name]));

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

export function CompanyProfile() {
  const { slug } = useParams<{ slug: string }>();
  const { data: company, isLoading } = useQuery({
    queryKey: ['company-profile', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('companies')
        .select(`
          *,
          products(*)
        `)
        .eq('slug', slug)
        .single();
      if (error) throw error;
      return data as CompanyProfile;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-1/4 bg-muted rounded" />
          <div className="h-32 w-full bg-muted rounded" />
          <div className="grid md:grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-24 bg-muted rounded" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="text-center py-16">
        <h2 className="text-heading-lg font-semibold mb-2">Empresa não encontrada</h2>
        <p className="text-body text-muted-foreground mb-6">A empresa solicitada não existe ou o link é inválido.</p>
        <Button asChild><Link to="/marketplace">Voltar ao Marketplace</Link></Button>
      </div>
    );
  }

  const countryName = countriesData[company.country_code] || company.country_code;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative h-48 bg-gradient-to-br from-primary/10 via-transparent to-savanna/10 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-[url('/mesh-1.svg')] opacity-5" />
        <div className="relative h-full p-8 flex items-end">
          <div className="flex items-center gap-6">
            <div className="relative w-20 h-20">
              <Avatar className="w-20 h-20">
                <AvatarImage src={company.logo_url} alt={company.name} />
                <AvatarFallback name={company.name} />
              </Avatar>
              {company.verification_level && (
                <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Badge variant={`verification${company.verification_level}` as any} className="text-xs">
                    N{company.verification_level}
                  </Badge>
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-display-sm font-bold">{company.name}</h1>
                {company.verification_level && (
                  <Badge variant={`verification${company.verification_level}` as any}>
                    Verificação Nível {company.verification_level}
                  </Badge>
                )}
              </div>
              <p className="text-body text-muted-foreground mt-1">{company.legal_name || 'Nome legal não informado'}</p>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-body-sm text-muted-foreground">
                <span className="flex items-center gap-1"><GlobeIcon className="h-4 w-4" />{countriesData[company.country_code]}</span>
                <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{company.sector}</span>
                <span className="flex items-center gap-1"><Users className="h-4 w-4" />{sizeLabels[company.size] || company.size}</span>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Button variant="outline" asChild>
                <Link to={`/conversations/new?company=${company.id}`}><MessageSquare className="h-4 w-4 mr-2" />Contactar</Link>
              </Button>
              <Button asChild>
                <Link to={`/marketplace?company=${company.id}`}><Package className="h-4 w-4 mr-2" />Ver ofertas</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-muted-foreground">Rating médio</p>
                <p className="text-display-sm font-bold text-foreground mt-1">{company.rating?.toFixed(1) || '—'}</p>
                <p className="text-body-xs text-success mt-1 flex items-center gap-1"><Star className="h-3 w-3 fill-current" />{company.total_deals} deals</p>
              </div>
              <Star className="h-6 w-6 text-savanna-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-muted-foreground">Negócios fechados</p>
                <p className="text-display-sm font-bold text-foreground mt-1">{formatNumber(company.total_deals)}</p>
              </div>
              <Package className="h-6 w-6 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-muted-foreground">Volume total (USD)</p>
                <p className="text-display-sm font-bold text-foreground mt-1">${(company.total_volume / 1000000).toFixed(1)}M</p>
              </div>
              <DollarSign className="h-6 w-6 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-muted-foreground">Membro desde</p>
                <p className="text-display-sm font-bold text-foreground mt-1">{formatRelativeTime(company.created_at).replace('Há ', '')}</p>
              </div>
              <Clock className="h-6 w-6 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="about" className="space-y-4">
        <TabsList>
          <TabsTrigger value="about">Sobre</TabsTrigger>
          <TabsTrigger value="products">Produtos/Serviços</TabsTrigger>
          <TabsTrigger value="offers">Ofertas Ativas</TabsTrigger>
          <TabsTrigger value="verification">Verificação</TabsTrigger>
          <TabsTrigger value="contact">Contactar</TabsTrigger>
        </TabsList>

        <TabsContent value="about" className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Sobre a empresa</CardTitle></CardHeader>
            <CardContent>
              <p className="text-body text-muted-foreground whitespace-pre-wrap">{company.description || 'Sem descrição disponível.'}</p>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Informações Legais</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Nome legal', value: 'Não informado' },
                  { label: 'NUIT / NIF', value: 'Não informado' },
                  { label: 'País', value: '' },
                  { label: 'Setor', value: '' },
                  { label: 'Tamanho', value: '' },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-medium">{item.value || '—'}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Localização e Contacto</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { icon: MapPin, label: 'Endereço', value: 'Não informado' },
                  { icon: MapPin, label: 'Cidade', value: 'Não informado' },
                  { icon: Phone, label: 'Telefone', value: 'Não informado' },
                  { icon: Mail, label: 'Email', value: 'Não informado' },
                  { icon: Globe, label: 'Website', value: 'Não informado' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b">
                    <item.icon className="h-5 w-5 text-muted-foreground" />
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-medium ml-auto">{item.value || '—'}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="products">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-heading-lg font-semibold">Produtos e Serviços</h2>
            <Button asChild variant="outline"><Plus className="h-4 w-4 mr-2" />Adicionar produto</Button>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Milho amarelo', category: 'Cereais', unit: 'ton', priceMin: 280, priceMax: 320, currency: 'USD', desc: 'Milho amarelo grau 1, umidade máx 14%', images: [] },
              { name: 'Castanha de caju', category: 'Frutos secos', unit: 'kg', priceMin: 8, priceMax: 12, currency: 'USD', desc: 'Castanha de caju crua, grau W320', images: [] },
              { name: 'Serviço logístico Maputo-Joburg', category: 'Logística', unit: 'ton', priceMin: 0.10, priceMax: 0.15, currency: 'USD', desc: 'Transporte rodoviário porta-a-porta', images: [] },
            ].map((product) => (
              <Card key={product.name} className="h-full">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold">{product.name}</h4>
                    <Badge variant="outline">{product.category}</Badge>
                  </div>
                  <p className="text-body-sm text-muted-foreground mb-3">{product.desc}</p>
                  <div className="flex items-center gap-4 text-body-sm">
                    <span>{product.priceMin} - {product.priceMax} {product.currency}/{product.unit}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
            {company.products.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p>Nenhum produto cadastrado ainda.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="offers">
          <div className="space-y-4">
            {[
              { id: '1', type: 'sell', title: 'Milho amarelo grau 1 - 500 ton/mês', sector: 'Agricultura', countries: ['MW', 'ZW', 'ZA'], volume: '500 ton/mês', price: '280-320 USD/ton', status: 'active' },
              { id: '2', type: 'buy', title: 'Procuro comprador de castanha de caju', sector: 'Agricultura', countries: ['KE', 'GH', 'NG'], volume: '200 ton', price: '8-12 USD/kg', status: 'active' },
              { id: '3', type: 'service', title: 'Logística Maputo-Joanesburgo', sector: 'Logística', countries: ['ZA'], volume: '100 ton/semana', price: '0.12-0.15 USD/kg', status: 'active' },
            ].map((offer) => (
              <Card key={offer.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{offer.title}</h4>
                        <Badge variant={offer.type === 'sell' ? 'success' : offer.type === 'buy' ? 'destructive' : 'info'}>{offer.type === 'sell' ? 'Ofereço' : offer.type === 'buy' ? 'Procuro' : 'Serviço'}</Badge>
                      </div>
                      <p className="text-body-sm text-muted-foreground">{offer.sector}</p>
                    </div>
                    <Badge variant="success">Ativa</Badge>
                  </div>
                  <div className="flex flex-wrap gap-4 mt-3 text-body-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{offer.countries.join(', ')}</span>
                    <span className="flex items-center gap-1"><Package className="h-3 w-3" />{offer.volume}</span>
                    <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{offer.price}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="verification">
          <div className="space-y-4">
            {[
              { level: 1, title: 'Verificação Básica', desc: 'Email e telefone confirmados', status: 'complete' },
              { level: 2, title: 'Verificação Documental', desc: 'Documentos legais da empresa validados', status: 'complete' },
              { level: 3, title: 'Verificação de Identidade', desc: 'Biometria e selfie do representante legal', status: 'pending' },
              { level: 4, title: 'Auditoria Presencial', desc: 'Validação física por parceiro certificado', status: 'pending' },
            ].map((step) => (
              <div key={step.level} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center text-success font-medium">✓</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Nível {step.level}: {step.title}</span>
                    <Badge variant="success">Concluído</Badge>
                  </div>
                  <p className="text-body-sm text-muted-foreground">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle>Entrar em contacto</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="subject">Assunto</Label>
                  <Input placeholder="Parceria comercial / Dúvida sobre produto / Outro" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Mensagem</Label>
                  <textarea rows={6} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent" placeholder="Descreva o seu interesse..." />
                </div>
                <Button type="submit">Enviar mensagem</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}