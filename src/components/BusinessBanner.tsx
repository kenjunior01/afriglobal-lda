import { Link } from 'react-router-dom';
import { Building2, AlertTriangle, ArrowRight } from 'lucide-react';

const BusinessBanner = () => (
  <section className="py-4 bg-background">
    <div className="container mx-auto px-4 grid md:grid-cols-2 gap-3">
      <Link to="/empresas" className="group bg-secondary text-secondary-foreground rounded-2xl p-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-secondary-foreground/15 flex items-center justify-center"><Building2 className="w-6 h-6" /></div>
        <div className="flex-1">
          <p className="font-display font-bold text-lg">Para Empresas</p>
          <p className="text-sm opacity-80">Fatura mensal, preço por volume e recolha programada.</p>
        </div>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </Link>
      <Link to="/carga-perigosa" className="group bg-card border border-border/60 rounded-2xl p-6 flex items-center gap-4 shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center"><AlertTriangle className="w-6 h-6 text-destructive" /></div>
        <div className="flex-1">
          <p className="font-display font-bold text-lg text-foreground">Carga Perigosa</p>
          <p className="text-sm text-muted-foreground">Mineração, gás, agroquímicos e indústria.</p>
        </div>
        <ArrowRight className="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>
  </section>
);

export default BusinessBanner;
