import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '@afriglobal/ui/components/ui/Avatar';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { Separator } from '@afriglobal/ui/components/ui/Separator';
import { cn, formatRelativeTime, formatNumber, formatCurrency } from '@afriglobal/ui/lib/utils';
import { Building2, Globe, Package, DollarSign, Shield, Check, Star, MapPin, Phone, Mail, Globe as GlobeIcon, Users, TrendingUp, Award, Clock, ExternalLink, MessageSquare, ChevronRight, Share2, Download, Flag } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/hooks/useAuthStore';
import { toast } from 'sonner';

interface Listing {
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
  incoterms?: string;
  paymentTerms?: string;
  certificationsRequired: string[];
  urgency: 'low' | 'medium' | 'high';
  status: string;
  matchScore?: number;
  companyName: string;
  companyCountry: string;
  companyVerification: number;
  companyLogo?: string;
  companySlug: string;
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

const countriesData: Record<string, string> = {
  MZ: 'Moçambique', AO: 'Angola', ZA: 'África do Sul', KE: 'Quénia',
  GH: 'Gana', NG: 'Nigéria', RW: 'Ruanda', TZ: 'Tanzânia',
  UG: 'Uganda', ZW: 'Zimbabué', ZM: 'Zâmbia', MW: 'Malawi',
  BW: 'Botswana', NA: 'Namíbia', SZ: 'Eswatini', LS: 'Lesoto',
  MU: 'Maurícia', SC: 'Seicheles', KM: 'Comores', CV: 'Cabo Verde',
  ST: 'São Tomé e Príncipe', GW: 'Guiné-Bissau', GN: 'Guiné',
  SL: 'Serra Leoa', LR: 'Libéria', CI: 'Costa do Marfim',
  BF: 'Burkina Faso', ML: 'Mali', NE: 'Níger', TD: 'Chade',
  CF: 'Rep. Centro-Africana', CG: 'Congo', CD: 'RD Congo',
  GA: 'Gabão', GQ: 'Guiné Equatorial', DJ: 'Djibuti',
  ER: 'Eritreia', ET: 'Etiópia', SO: 'Somália', SD: 'Sudão',
  SS: 'Sudão do Sul', EG: 'Egito', LY: 'Líbia', TN: 'Tunísia',
  DZ: 'Argélia', MA: 'Marrocos', MR: 'Mauritânia',
};

export function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [showContact, setShowContact] = useState(false);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('opportunities')
        .select(`
          *,
          company:companies!opportunities_company_id_fkey(name, country_code, verification_level, slug, logo_url)
        `)
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as Listing;
    },
    enabled: !!id,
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

  if (!listing) {
    return (
      <div className="text-center py-16">
        <h2 className="text-heading-lg font-semibold mb-2">Oportunidade não encontrada</h2>
        <p className="text-body text-muted-foreground mb-6">A listagem solicitada não existe ou foi removida.</p>
        <Button asChild><Link to="/marketplace">Voltar ao Marketplace</Link></Button>
      </div>
    );
  }

  const countryName = countriesData[listing.companyCountry] || listing.companyCountry;
  const typeInfo = typeLabels[listing.type];
  const urgencyInfo = urgencyLabels[listing.urgency];

  const handleContact = async () => {
    if (!user) {
      toast.error('Faça login para contactar');
      return;
    }
    setShowContact(true);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: listing.title,
          text: listing.description,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copiado para a área de transferência');
    }
  };

  const handleReport = () => {
    toast.success('Denúncia registada. A nossa equipa vai analisar.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Badge variant={typeInfo.color as any}>{typeInfo.label}</Badge>
            <Badge variant="outline">{listing.sector}</Badge>
            <Badge variant={urgencyInfo.color as any}>{urgencyInfo.label}</Badge>
            <Badge variant="outline">{listing.status === 'active' ? 'Ativa' : listing.status}</Badge>
          </div>
          <h1 className="text-display-sm font-bold text-foreground mb-2">{listing.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-body-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{listing.companyName}</span>
            <span className="flex items-center gap-1"><Globe className="h-4 w-4" />{countriesData[listing.companyCountry]}</span>
            {listing.companyVerification && (
              <Badge variant={`verification${listing.companyVerification}` as any}>
                Verificação Nível {listing.companyVerification}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleShare}><Share2 className="h-4 w-4 mr-2" />Partilhar</Button>
          <Button variant="outline" onClick={handleReport}><Flag className="h-4 w-4 mr-2" />Denunciar</Button>
          <Button onClick={handleContact} className="bg-primary text-primary-foreground hover:bg-primary/90">
            <MessageSquare className="h-4 w-4 mr-2" />Contactar
          </Button>
        </div>
      </div>

      {/* Key Info Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-muted-foreground">Tipo</p>
                <p className="text-heading-sm font-bold text-foreground mt-1">{typeInfo.label}</p>
              </div>
              <div className={cn('p-2 rounded-xl', `bg-${typeInfo.color}/10 text-${typeInfo.color}`)}>
                <Package className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-muted-foreground">Volume</p>
                <p className="text-heading-sm font-bold text-foreground mt-1">
                  {listing.volumeMin || 0}{listing.volumeMax ? ` - ${listing.volumeMax}` : ''} {listing.volumeUnit}
                </p>
              </div>
              <Package className="h-5 w-5 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-muted-foreground">Preço</p>
                <p className="text-heading-sm font-bold text-foreground mt-1">
                  {listing.priceMin || 0}{listing.priceMax ? ` - ${listing.priceMax}` : ''} {listing.currency}/{listing.volumeUnit}
                </p>
              </div>
              <DollarSign className="h-5 w-5 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-muted-foreground">Urgência</p>
                <p className="text-heading-sm font-bold text-foreground mt-1">
                  <Badge variant={urgencyLabels[listing.urgency].color as any}>{urgencyLabels[listing.urgency].label}</Badge>
                </p>
              </div>
              <TrendingUp className="h-5 w-5 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Descrição</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-body text-muted-foreground whitespace-pre-wrap">{listing.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Detalhes Comerciais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium">Incoterms</h4>
                  <p className="text-body text-muted-foreground">{listing.incoterms || 'Não especificado'}</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Termos de Pagamento</h4>
                  <p className="text-body text-muted-foreground">{listing.paymentTerms || 'Não especificado'}</p>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Certificações Exigidas</h4>
                <div className="flex flex-wrap gap-2">
                  {listing.certificationsRequired.length > 0 ? (
                    listing.certificationsRequired.map((cert) => (
                      <Badge key={cert} variant="outline">{cert}</Badge>
                    ))
                  ) : (
                    <span className="text-body-sm text-muted-foreground">Nenhuma certificação específica exigida</span>
                  )}
                </div>
              </div>
              {listing.subSector && (
                <div className="space-y-2">
                  <h4 className="font-medium">Sub-setor</h4>
                  <p className="text-body text-muted-foreground">{listing.subSector}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Mercados-Alvo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {listing.targetCountries.map((code) => (
                  <Badge key={code} variant="outline">{countriesData[code] || code}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {listing.certificationsRequired.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Certificações Exigidas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {listing.certificationsRequired.map((cert) => (
                    <Badge key={cert} variant="secondary">{cert}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: Company Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Sobre a Empresa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={listing.companyLogo} alt={listing.companyName} />
                    <AvatarFallback name={listing.companyName} />
                  </Avatar>
                  {listing.companyVerification && (
                    <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Badge variant={`verification${listing.companyVerification}` as any} className="text-xs">
                        N{listing.companyVerification}
                      </Badge>
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold">{listing.companyName}</h3>
                  <p className="text-body-sm text-muted-foreground">{countriesData[listing.companyCountry]}</p>
                  <div className="flex items-center gap-2 mt-2">
                    {listing.companyVerification && (
                      <Badge variant={`verification${listing.companyVerification}` as any}>
                        Verificação Nível {listing.companyVerification}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t">
                <Button variant="outline" asChild className="w-full" onClick={handleContact}>
                  <MessageSquare className="h-4 w-4 mr-2" />Iniciar conversa
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link to={`/company/${listing.companySlug}`}><ExternalLink className="h-4 w-4 mr-2" />Ver perfil completo</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Estatísticas da Empresa</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-display-sm font-bold text-foreground">4.8</p>
                  <p className="text-body-xs text-muted-foreground">Rating médio</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-display-sm font-bold text-foreground">23</p>
                  <p className="text-body-xs text-muted-foreground">Deals fechados</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-display-sm font-bold text-foreground">$2.4M</p>
                  <p className="text-body-xs text-muted-foreground">Volume total</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informações de Contacto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Globe className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-body-xs text-muted-foreground">País</p>
                  <p className="font-medium">{countriesData[listing.companyCountry]}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-body-xs text-muted-foreground">Setor</p>
                  <p className="font-medium">{listing.sector}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Users className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-body-xs text-muted-foreground">Tamanho</p>
                  <p className="font-medium">Pequena (10-49)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Similar Listings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Oportunidades Similares</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { id: '1', title: 'Milho branco grau 2 - 300 ton/mês', type: 'sell', sector: 'Agricultura', country: 'MW', volume: '300 ton/mês', price: '270-300 USD/ton' },
              { id: '2', title: 'Procuro comprador de soja não-GMO', type: 'buy', sector: 'Agricultura', country: 'BR', volume: '1000 ton', price: '350-400 USD/ton' },
              { id: '3', title: 'Serviço logístico Beira-Harare', type: 'service', sector: 'Logística', country: 'ZW', volume: '50 ton/semana', price: '0.14-0.18 USD/kg' },
            ].map((item) => (
              <Link key={item.id} to={`/marketplace/${item.id}`} className="block">
                <div className="flex items-start gap-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Package className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-foreground truncate">{item.title}</h4>
                      <Badge variant={typeLabels[item.type]?.color as any}>{typeLabels[item.type]?.label}</Badge>
                    </div>
                    <p className="text-body-sm text-muted-foreground truncate mt-1">{item.sector} • {countriesData[item.country] || item.country}</p>
                    <div className="flex items-center gap-3 mt-2 flex-wrap text-body-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Package className="h-3 w-3" />{item.volume}</span>
                      <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{item.price}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}