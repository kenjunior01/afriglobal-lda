import { useEnglishCopy } from '@/lib/english-copy';
import NewsletterSignup from '@/components/NewsletterSignup';
import { Link } from 'react-router-dom';
import { Truck, MapPin, Phone, Mail, Clock, Facebook, MessageCircle, FileCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { company, whatsappLink } from '@/config/company';

const Footer = () => {
  const tr = useEnglishCopy();
  return (
  <footer id="contacto" className="bg-secondary text-secondary-foreground pb-20 md:pb-0">
    <div className="container mx-auto px-4 py-12">
      <div className="rounded-3xl bg-secondary-foreground/10 p-5 mb-10 max-w-xl"><NewsletterSignup /></div>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Truck className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg leading-none">Afri Global</h3>
              <p className="text-xs opacity-70">{tr("Logística Lda")}</p>
            </div>
          </div>
          <p className="text-sm opacity-70 mb-5 leading-relaxed">
            {tr("Transporte de carga geral, encomendas, documentos e carga perigosa de Maputo para todo o país.")}
          </p>
          <div className="flex gap-2">
            <a href={company.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"
              className="w-9 h-9 rounded-lg bg-secondary-foreground/10 flex items-center justify-center hover:bg-primary transition-colors">
              <Facebook className="w-4 h-4" />
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
              className="w-9 h-9 rounded-lg bg-secondary-foreground/10 flex items-center justify-center hover:bg-primary transition-colors">
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-display font-semibold mb-4 text-sm">{tr("Soluções")}</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/quem-somos" className="opacity-70 hover:opacity-100">{tr("Quem somos")}</Link></li>
            <li><Link to="/empresas" className="opacity-70 hover:opacity-100">{tr("Para Empresas")}</Link></li>
            <li><Link to="/carga-perigosa" className="opacity-70 hover:opacity-100">{tr("Carga Perigosa")}</Link></li>
            <li><a href="/cotar" className="opacity-70 hover:opacity-100">{tr("Calcular Preço")}</a></li>
            <li><Link to="/rastrear" className="opacity-70 hover:opacity-100">{tr("Rastrear Envio")}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold mb-4 text-sm">{tr("Partidas")}</h4>
          <ul className="space-y-2.5">
            {company.departures.map((d) => (
              <li key={d.route} className="text-sm">
                <span className="opacity-90">{d.route}</span>
                <span className="block text-xs opacity-60">{d.days === "A confirmar" ? tr("A confirmar") : d.days}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold mb-4 text-sm">{tr("Contacto")}</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2.5"><MapPin className="w-4 h-4 text-primary mt-0.5" /><span className="opacity-70">{company.address}</span></li>
            <li className="flex gap-2.5"><Phone className="w-4 h-4 text-primary mt-0.5" /><span className="opacity-70">{company.phoneDisplay}</span></li>
            <li className="flex gap-2.5"><Mail className="w-4 h-4 text-primary mt-0.5" /><span className="opacity-70">{company.email}</span></li>
            <li className="flex gap-2.5"><Clock className="w-4 h-4 text-primary mt-0.5" /><span className="opacity-70">{company.hours}</span></li>
            <li className="flex gap-2.5"><FileCheck className="w-4 h-4 text-primary mt-0.5" /><span className="opacity-70">NUIT {company.nuit} · {tr("Licença INCM")} {company.incmLicense}</span></li>
          </ul>
          <Button variant="whatsapp" className="mt-5 w-full" onClick={() => window.open(whatsappLink(), '_blank')}>
            <MessageCircle className="w-4 h-4" /> {tr("Fale Connosco")}
          </Button>
        </div>
      </div>
    </div>
    <div className="border-t border-secondary-foreground/10">
      <div className="container mx-auto px-4 py-5 text-xs opacity-60">
        © {new Date().getFullYear()} {company.name}. {tr("Todos os direitos reservados.")}
      </div>
    </div>
  </footer>
);
};

export default Footer;
