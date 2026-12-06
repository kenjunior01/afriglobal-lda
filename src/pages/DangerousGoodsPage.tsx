import { useEnglishCopy } from '@/lib/english-copy';
import { Link } from 'react-router-dom';
import { AlertTriangle, Flame, FlaskConical, Droplets, Battery, Skull, FileCheck, PackageCheck, Truck, ArrowRight } from 'lucide-react';
import PageShell from '@/components/PageShell';
import { Button } from '@/components/ui/button';
import { company, whatsappLink } from '@/config/company';

const classes = [
  { icon: Flame, name: 'Líquidos inflamáveis', note: 'Classe 3 — combustíveis, tintas, solventes' },
  { icon: FlaskConical, name: 'Corrosivos', note: 'Classe 8 — ácidos, baterias, químicos' },
  { icon: Skull, name: 'Tóxicos', note: 'Classe 6 — pesticidas e agroquímicos' },
  { icon: Droplets, name: 'Oxidantes', note: 'Classe 5 — fertilizantes, peróxidos' },
  { icon: Battery, name: 'Diversos', note: 'Classe 9 — baterias de lítio, outros' },
  { icon: AlertTriangle, name: 'Gases', note: 'Classe 2 — gases comprimidos' },
];

const steps = [
  { icon: FileCheck, title: 'Envie a ficha de segurança', text: 'Ficha de dados de segurança (FDS/MSDS) e número ONU do produto.' },
  { icon: PackageCheck, title: 'Embalagem e rotulagem', text: 'Verificamos embalagem homologada, rótulos e marcações.' },
  { icon: Truck, title: 'Transporte e documentos', text: 'Documento de transporte, sinalização do veículo e motorista habilitado.' },
];

const DangerousGoodsPage = () => {
  const tr = useEnglishCopy();
  return (
  <PageShell title={tr("Carga Perigosa")}>
    <section className="container mx-auto px-4 py-8">
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-destructive/10 text-destructive text-xs font-medium mb-4">
        <AlertTriangle className="w-3.5 h-3.5" /> {tr("Mercadorias perigosas")}
      </span>
      <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3 max-w-2xl">
        {tr("Carga perigosa transportada")} <span className="text-primary">{tr("com segurança e dentro da lei")}</span>
      </h2>
      <p className="text-muted-foreground max-w-xl mb-6">
        {tr("Para mineração, petróleo e gás, agroquímicos e indústria. Tratamos da documentação e do manuseamento do início ao fim.")}
      </p>
      <div className="flex flex-wrap gap-2 mb-10">
        <Button variant="hero" asChild><Link to="/empresas#proposta">{tr("Pedir proposta")} <ArrowRight className="w-4 h-4" /></Link></Button>
        <Button variant="whatsapp" onClick={() => window.open(whatsappLink(tr("Olá, preciso de transportar carga perigosa.")), '_blank')}>{tr("Falar no WhatsApp")}</Button>
      </div>

      <h3 className="font-display text-lg font-bold text-foreground mb-4">{tr("Classes que transportamos")}</h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
        {classes.map((c) => (
          <div key={tr(c.name)} className="bg-card rounded-2xl p-5 border border-border/60 shadow-sm flex gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0"><c.icon className="w-5 h-5 text-primary" /></div>
            <div><p className="font-semibold text-sm text-foreground">{tr(c.name)}</p><p className="text-xs text-muted-foreground">{tr(c.note)}</p></div>
          </div>
        ))}
      </div>

      <h3 className="font-display text-lg font-bold text-foreground mb-4">{tr("Como funciona")}</h3>
      <div className="grid md:grid-cols-3 gap-3 mb-10">
        {steps.map((s, i) => (
          <div key={tr(s.title)} className="bg-card rounded-2xl p-5 border border-border/60 shadow-sm">
            <span className="text-xs font-bold text-primary">{tr("Passo")} {i + 1}</span>
            <s.icon className="w-6 h-6 text-secondary my-2" />
            <p className="font-semibold text-sm text-foreground mb-1">{tr(s.title)}</p>
            <p className="text-xs text-muted-foreground">{tr(s.text)}</p>
          </div>
        ))}
      </div>

      <div className="bg-secondary text-secondary-foreground rounded-2xl p-6">
        <h3 className="font-display text-lg font-bold mb-2">{tr("Licenças e conformidade")}</h3>
        <p className="text-sm opacity-80">{tr("Licença INCM:")} {company.incmLicense} · NUIT: {company.nuit}</p>
        <p className="text-sm opacity-80 mt-1">{tr("Documentação disponível a pedido para processos de qualificação de fornecedores.")}</p>
      </div>
    </section>
  </PageShell>
);
};

export default DangerousGoodsPage;
