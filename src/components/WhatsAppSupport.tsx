import { MessageCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { whatsappLink } from '@/config/company';
const WhatsAppSupport = () => {
  const [isOpen, setIsOpen] = useState(false);
  return <><Button size="icon" variant="secondary" aria-label="Apoio AfriGlobal" onClick={() => setIsOpen(!isOpen)} className="fixed bottom-20 md:bottom-6 right-4 z-50 w-14 h-14 rounded-full shadow-lg">{isOpen ? <X /> : <MessageCircle />}</Button>{isOpen && <div className="fixed bottom-36 md:bottom-24 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] bg-card rounded-lg border border-border shadow-xl p-4 space-y-3"><h3 className="font-semibold">Apoio AfriGlobal</h3><p className="text-xs text-muted-foreground">Acordos e comprovativos devem ficar na plataforma. WhatsApp serve para contacto inicial e alertas.</p><Button asChild className="w-full"><Link to="/mensagens">Mensagens e comprovativos</Link></Button><Button asChild variant="outline" className="w-full"><Link to="/ia">IA AfriGlobal</Link></Button><Button asChild variant="ghost" className="w-full"><a href={whatsappLink('Olá! Quero informações iniciais sobre a AfriGlobal.')} target="_blank" rel="noreferrer">Contacto inicial por WhatsApp</a></Button></div>}</>;
};
export default WhatsAppSupport;