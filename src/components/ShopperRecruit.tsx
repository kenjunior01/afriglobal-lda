import { Link } from 'react-router-dom';
import { BadgeCheck, Wallet, MapPin, Users, ArrowRight } from 'lucide-react';
import { useEnglishCopy } from '@/lib/english-copy';

const perks = [
  { icon: Wallet, t: 'Defina a sua taxa', d: 'Você decide quanto cobra por kg ou por compra.' },
  { icon: MapPin, t: 'Cá dentro ou lá fora', d: 'Compre na sua província ou em viagem ao estrangeiro.' },
  { icon: Users, t: 'Clientes prontos', d: 'Os pedidos chegam até si, com pagamento combinado.' },
  { icon: BadgeCheck, t: 'Selo verificado', d: 'Perfil com avaliações reais que provam o seu trabalho.' },
];

const ShopperRecruit = () => {
  const tr = useEnglishCopy();
  return (
  <section className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground p-6">
    <p className="relative text-[11px] font-semibold uppercase tracking-wider opacity-80">{tr('Junte-se à rede')}</p>
    <h2 className="relative font-display text-2xl font-bold leading-tight mt-1">{tr('Transforme as suas compras')}<br />{tr('num rendimento.')}</h2>
    <div className="relative grid grid-cols-2 gap-3 mt-5">
      {perks.map(({ icon: I, t, d }) => (
        <div key={t} className="rounded-2xl bg-primary-foreground/10 p-3">
          <I className="w-5 h-5" />
          <p className="text-sm font-semibold mt-1.5">{tr(t)}</p>
          <p className="text-[11px] opacity-80 leading-snug">{tr(d)}</p>
        </div>
      ))}
    </div>
    <Link to="/compras/painel" className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-background text-foreground px-5 py-2.5 text-sm font-semibold">
      {tr('Quero ser personal shopper')} <ArrowRight className="w-4 h-4" />
    </Link>
    <p className="relative text-[10px] opacity-70 mt-2">{tr('Registo gratuito · Verificação com BI, NUIT e selfie')}</p>
  </section>
); };

export default ShopperRecruit;
