import { Link } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent } from '@afriglobal/ui/components/ui/Card';
import { ArrowRight, Check, Globe, Users, Shield, TrendingUp, Target, Zap, BarChart3 } from 'lucide-react';
import { cn } from '@afriglobal/ui/lib/utils';

const features = [
  {
    icon: Target,
    title: 'Matchmaking Inteligente',
    description: 'Algoritmo Match Score analisa geografia, setor, necessidades e reputação para conectar compradores e vendedores certos.',
  },
  {
    icon: Globe,
    title: 'Cobertura Pan-Africana',
    description: '54 países AfCFTA, corredores logísticos mapeados, moedas locais, regulamentos por país — tudo numa plataforma.',
  },
  {
    icon: Users,
    title: 'Marketplace B2B Transacional',
    description: 'Listagens tipadas (Procuro/Ofereço/Parceria/Investimento/Serviço), chat de negociação, propostas PDF, NDA digital.',
  },
  {
    icon: Shield,
    title: 'Confiança Verificada',
    description: 'Verificação em 4 níveis (BI/NUIT/Selfie/Auditoria), rating bilateral pós-deal, reputação portátil, dispute resolution.',
  },
  {
    icon: TrendingUp,
    title: 'Intelligence de Mercado',
    description: 'Dashboards por país/setor, tendências de preço, alertas regulatórios, financiamento disponível, corredores logísticos.',
  },
  {
    icon: Zap,
    title: 'Pagamentos Seguros Sem Custódia',
    description: 'Comprovativo com OCR + marca de água + confirmação checklist — plataforma não toca no dinheiro dos deals.',
  },
];

const stats = [
  { value: '54', label: 'Países AfCFTA' },
  { value: '1.4B', label: 'Consumidores' },
  { value: '$3.4T', label: 'PIB Combinado' },
  { value: '0%', label: 'Tarifas AfCFTA' },
];

const testimonials = [
  {
    quote: 'Encontramos 3 compradores de caju no Quénia e Gana na primeira semana. O Match Score poupou meses de prospecção.',
    author: 'João Silva',
    role: 'Exportador, Maputo',
    company: 'AgroExport Moçambique',
  },
  {
    quote: 'A intelligence de corredores logísticos reduziu nosso custo de frete Maputo-Joanesburgo em 18%. Dados reais, não estimativas.',
    author: 'Fatima Alvaro',
    role: 'Diretora Logística, Nairobi',
    company: 'East Africa Traders',
  },
  {
    quote: 'Como investidor, o deal flow filtrado por setor e país é imbatível. Acesso direto aos fundadores, sem intermediários.',
    author: 'Kwame Asante',
    role: 'Managing Partner, Accra',
    company: 'Volta Ventures',
  },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 bg-[url('/mesh-1.svg')] opacity-5" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-transparent to-savanna-50 dark:from-brand-950 dark:via-transparent dark:to-savanna-950" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6 animate-in fade-in slide-up-4">
              <Zap className="h-4 w-4" />
              <span>Lançamento: AfriGlobal Connect — Infraestrutura digital para negócios em África</span>
            </div>
            <h1 className="text-display-xl lg:text-display-lg font-bold tracking-tight text-foreground mb-6 animate-in fade-in slide-up-4" style={{ animationDelay: '100ms' }}>
              A infraestrutura digital{' '}
              <span className="gradient-text">para negócios em África</span>
            </h1>
            <p className="text-body-lg lg:text-heading-sm text-muted-foreground max-w-2xl mx-auto mb-10 animate-in fade-in slide-up-4" style={{ animationDelay: '200ms' }}>
              Conectamos compradores, vendedores, investidores e parceiros em 54 países AfCFTA.
              Matchmaking inteligente, marketplace transacional, intelligence de mercado — tudo numa plataforma.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-up-4" style={{ animationDelay: '300ms' }}>
              <Button size="xl" asChild>
                <Link to="/register">Criar perfil gratuito <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link to="/login">Ver demo</Link>
              </Button>
            </div>
          </div>

          {/* Trust stats */}
          <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-up-4" style={{ animationDelay: '400ms' }}>
            {stats.map((stat) => (
              <div key={stat.label} className="text-center p-6 rounded-xl bg-card border border-border">
                <div className="text-display-md font-bold text-primary gradient-text">{stat.value}</div>
                <div className="text-body-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 lg:py-28 bg-card border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-display-sm font-bold text-foreground mb-4">Como funciona em 3 passos</h2>
            <p className="text-body-lg text-muted-foreground">Do perfil ao deal fechado — simplicidade com profundidade.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Criar Perfil Empresarial',
                description: 'Onboarding guiado com verificação BI/NUIT/Selfie. Defina setor, produtos, certificações, capacidade e mercados-alvo.',
                icon: Users,
              },
              {
                step: '02',
                title: 'Receber Matches Inteligentes',
                description: 'Feed diário personalizado com Match Score transparente. Filtros por país, setor, volume, certificações. Match reverso incluído.',
                icon: Target,
              },
              {
                step: '03',
                title: 'Fechar Negócios Seguros',
                description: 'Chat de negociação, propostas PDF, NDA digital, Data Room. Comprovativo de pagamento com OCR + confirmação checklist. Rating bilateral automático.',
                icon: Shield,
              },
            ].map((item) => (
              <Card key={item.step} className="h-full bg-card/50 border-border/50 hover:border-primary/50 transition-colors">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-body-xs font-medium text-primary/70 bg-primary/10 px-2 py-0.5 rounded-full">{item.step}</span>
                    <item.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-heading-md font-semibold mb-2">{item.title}</h3>
                  <p className="text-body text-muted-foreground flex-1">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-display-sm font-bold text-foreground mb-4">Tudo o que precisa para fazer negócios em África</h2>
            <p className="text-body-lg text-muted-foreground">Funcionalidades desenhadas para a realidade do comércio africano transfronteiriço.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="h-full hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-heading-sm font-semibold mb-2">{feature.title}</h3>
                  <p className="text-body text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 lg:py-28 bg-card border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-display-sm font-bold text-foreground mb-4">Confiança de quem faz acontecer</h2>
            <p className="text-body-lg text-muted-foreground">Empresas reais, resultados reais em toda a África.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, i) => (
              <Card key={i} className="h-full">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Check key={i} className="h-5 w-5 text-savanna-500 fill-current" />
                    ))}
                  </div>
                  <p className="text-body text-foreground mb-6 flex-1">"{testimonial.quote}"</p>
                  <div className="border-t pt-4">
                    <p className="font-medium">{testimonial.author}</p>
                    <p className="text-body-sm text-muted-foreground">{testimonial.role}</p>
                    <p className="text-body-xs text-muted-foreground/70">{testimonial.company}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-600 via-brand-700 to-brand-800" aria-hidden="true" />
        <div className="absolute inset-0 bg-[url('/mesh-2.svg')] opacity-10" aria-hidden="true" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-display-sm font-bold text-white mb-6">Pronto para expandir o seu negócio para toda a África?</h2>
          <p className="text-body-lg text-brand-100 mb-10 max-w-2xl mx-auto">
            Junte-se a centenas de empresas que já estão a usar a AfriGlobal Connect para encontrar parceiros, fechar deals e crescer além-fronteiras.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="xl" variant="secondary" asChild className="w-full sm:w-auto">
              <Link to="/register">Começar grátis <ArrowRight className="ml-2 h-5 w-5" /></Link>
            </Button>
            <Button size="xl" variant="outline" className="border-brand-300 text-white hover:bg-brand-900 w-full sm:w-auto" asChild>
              <Link to="/login">Ver demonstração</Link>
            </Button>
          </div>
          <p className="mt-6 text-body-sm text-brand-300">Sem cartão de crédito • Cancelamento a qualquer momento • Conformidade AfCFTA</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/30 border-t border-border py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <h3 className="text-heading-sm font-semibold mb-4">AfriGlobal Connect</h3>
              <p className="text-body text-muted-foreground">
                A infraestrutura digital para negócios em África. Conectamos 54 países, 1,4 mil milhões de pessoas e $3,4T de PIB.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-3">Produto</h4>
              <ul className="space-y-2 text-body-sm text-muted-foreground">
                <li><Link to="/opportunities" className="hover:text-foreground">Oportunidades</Link></li>
                <li><Link to="/marketplace" className="hover:text-foreground">Marketplace</Link></li>
                <li><Link to="/intelligence" className="hover:text-foreground">Intelligence</Link></li>
                <li><Link to="/pricing" className="hover:text-foreground">Preços</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-3">Empresa</h4>
              <ul className="space-y-2 text-body-sm text-muted-foreground">
                <li><Link to="/about" className="hover:text-foreground">Sobre nós</Link></li>
                <li><Link to="/blog" className="hover:text-foreground">Blog</Link></li>
                <li><Link to="/careers" className="hover:text-foreground">Carreiras</Link></li>
                <li><Link to="/contact" className="hover:text-foreground">Contacto</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-3">Legal</h4>
              <ul className="space-y-2 text-body-sm text-muted-foreground">
                <li><Link to="/privacy" className="hover:text-foreground">Privacidade</Link></li>
                <li><Link to="/terms" className="hover:text-foreground">Termos</Link></li>
                <li><Link to="/compliance" className="hover:text-foreground">Conformidade</Link></li>
                <li><Link to="/cookies" className="hover:text-foreground">Cookies</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-body-sm text-muted-foreground">© 2024 AfriGlobal Connect. Todos os direitos reservados.</p>
            <div className="flex items-center gap-6">
              <a href="https://twitter.com/afriglobal" className="text-muted-foreground hover:text-foreground" aria-label="Twitter">Twitter</a>
              <a href="https://linkedin.com/company/afriglobal" className="text-muted-foreground hover:text-foreground" aria-label="LinkedIn">LinkedIn</a>
              <a href="https://github.com/afriglobal" className="text-muted-foreground hover:text-foreground" aria-label="GitHub">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}