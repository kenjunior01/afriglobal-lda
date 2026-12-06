import { Link } from 'react-router-dom';
import { ArrowUpRight, Globe2, ShieldCheck, Store, Truck, MessageCircle } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BottomNav from '@/components/BottomNav';
import PanelBackground from '@/components/PanelBackground';
import DashboardReveal from '@/components/DashboardReveal';
import BrandLogo from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import { useLang } from '@/contexts/LanguageContext';
import { whatsappLink } from '@/config/company';
import convoy from '@/assets/hero-convoy.jpg';
import warehouse from '@/assets/slide-warehouse.jpg';

export default function AboutPage() {
  const { lang } = useLang();
  const en = lang === 'en';
  const services = [
    { icon: Truck, title: en ? 'Logistics' : 'Logística', text: en ? 'Shipment requests, price estimates and recorded delivery stages.' : 'Pedidos de envio, estimativas de preço e etapas de entrega registadas.', to: '/cotar' },
    { icon: Globe2, title: 'Personal shoppers', text: en ? 'Verified profiles and shopping requests connected to trips.' : 'Perfis verificados e pedidos de compras ligados a viagens.', to: '/compras' },
    { icon: Store, title: en ? 'National market' : 'Mercado Nacional', text: en ? 'A place for provincial sellers and buyers to connect.' : 'Um espaço de ligação entre vendedores das províncias e compradores.', to: '/mercado' },
  ];
  return <div className="relative isolate min-h-screen pb-16 md:pb-0">
    <PanelBackground variant="account" />
    <Header />
    <main>
      <section className="relative flex min-h-[440px] items-end overflow-hidden bg-primary text-primary-foreground sm:min-h-[480px]">
        <img src={convoy} alt={en ? 'Logistics vehicles on a transport route' : 'Veículos de logística numa rota de transporte'} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-foreground/65" />
        <div className="container relative mx-auto px-4 py-12 sm:py-16">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase"><span className="h-px w-10 bg-primary-foreground" />{en ? 'About us · Mozambique' : 'Quem somos · Moçambique'}</p>
          <h1 className="max-w-3xl break-words font-display text-4xl font-bold leading-tight sm:text-6xl">Afri Global Lda</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed sm:text-lg">{en ? 'Connecting shipments, shoppers and provincial businesses through AfriGlobal Connect.' : 'Ligamos envios, personal shoppers e negócios das províncias através da AfriGlobal Connect.'}</p>
          <div className="mt-7 flex flex-wrap gap-3"><Button asChild><Link to="/cotar">{en ? 'Request a quote' : 'Pedir cotação'}<ArrowUpRight /></Link></Button><Button asChild variant="secondary"><a href={whatsappLink()} target="_blank" rel="noreferrer"><MessageCircle />{en ? 'Talk to us' : 'Fale connosco'}</a></Button></div>
        </div>
      </section>
      <section className="container mx-auto grid gap-8 border-b border-border px-4 py-12 md:grid-cols-[1fr_2fr] md:py-16">
        <div><BrandLogo /><p className="mt-5 text-sm font-medium text-secondary">{en ? 'Local connections. Wider horizons.' : 'Ligações locais. Horizontes mais amplos.'}</p></div>
        <DashboardReveal><h2 className="font-display text-3xl font-semibold">{en ? 'A meeting point for people and commerce.' : 'Um ponto de encontro entre pessoas e comércio.'}</h2><p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">{en ? 'Afri Global Lda brings logistics and shopping services together in one platform, with Mozambique at the centre. Customers, shoppers, sellers and the operations team can keep requests and conversations connected to each order.' : 'A Afri Global Lda reúne serviços de logística e compras numa plataforma, com Moçambique no centro. Clientes, shoppers, vendedores e a equipa operacional podem manter os pedidos e as conversas ligados a cada encomenda.'}</p></DashboardReveal>
      </section>
      <section className="container mx-auto px-4 py-12 md:py-16">
        <p className="mb-3 text-xs font-semibold uppercase text-secondary">{en ? 'Our services' : 'Os nossos serviços'}</p><h2 className="mb-8 font-display text-3xl font-semibold">{en ? 'Different journeys. One connection.' : 'Diferentes percursos. Uma ligação.'}</h2>
        <div className="grid gap-6 md:grid-cols-3">{services.map((s, i) => <DashboardReveal key={s.to}><article className="flex h-full flex-col border-t border-border pt-6"><div className="mb-6 flex items-center justify-between"><s.icon className="h-8 w-8 text-primary" /><span className="font-mono text-xs text-muted-foreground">0{i + 1}</span></div><h3 className="font-display text-xl font-semibold">{s.title}</h3><p className="mt-3 mb-5 flex-1 text-sm leading-relaxed text-muted-foreground">{s.text}</p><Button asChild variant="outline" className="w-fit"><Link to={s.to}>{en ? 'Explore' : 'Explorar'}<ArrowUpRight /></Link></Button></article></DashboardReveal>)}</div>
      </section>
      <section className="bg-muted/70">
        <div className="container mx-auto grid items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-16">
          <img src={warehouse} alt={en ? 'Logistics warehouse illustration' : 'Imagem ilustrativa de armazém logístico'} className="aspect-[4/3] w-full rounded-lg object-cover" loading="lazy" />
          <DashboardReveal><ShieldCheck className="mb-5 h-8 w-8 text-secondary" /><h2 className="font-display text-3xl font-semibold">{en ? 'Clarity at every stage.' : 'Clareza em cada etapa.'}</h2><ul className="mt-6 space-y-5 text-sm leading-relaxed text-muted-foreground"><li>{en ? 'A shopper’s last confirmed city and time are not live tracking and do not prove where an order is.' : 'A cidade e hora da última confirmação do shopper não são rastreio em tempo real nem comprovam onde está uma encomenda.'}</li><li>{en ? 'Order status is shown separately. Flight and vessel information does not confirm that cargo is aboard.' : 'O estado da encomenda aparece separadamente. Informações de voos e navios não confirmam que a carga está a bordo.'}</li><li>{en ? 'Keep agreements and receipts in the platform’s private order conversations.' : 'Mantenha acordos e comprovativos nas conversas privadas dos pedidos dentro da plataforma.'}</li></ul><Button asChild variant="ghost" className="mt-6 px-0"><Link to="/guia">{en ? 'Read our guide' : 'Consultar o guia'}<ArrowUpRight /></Link></Button></DashboardReveal>
        </div>
      </section>
      <section className="container mx-auto flex flex-wrap items-center justify-between gap-6 px-4 py-12"><div><p className="text-xs font-semibold uppercase text-secondary">AfriGlobal Connect</p><h2 className="mt-3 font-display text-2xl font-semibold">{en ? 'What would you like to move forward?' : 'O que pretende fazer avançar?'}</h2></div><Button asChild><Link to="/desk">AfriGlobal Desk<ArrowUpRight /></Link></Button></section>
    </main>
    <Footer /><BottomNav />
  </div>;
}