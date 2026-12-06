import { Link } from 'react-router-dom';
import { MessageCircle, Bot, Store, Globe2, Package, Compass, BookOpen, Newspaper } from 'lucide-react';
import { Button } from './ui/button';
const services = [ ['/mensagens', 'Mensagens', MessageCircle], ['/ia', 'IA AfriGlobal', Bot], ['/mercado', 'Mercado Nacional', Store], ['/compras', 'Compras', Globe2], ['/desk', 'Envios', Package], ['/explorar', 'Câmbio e transportes', Compass], ['/guia', 'Guia', BookOpen], ['/blog', 'Notícias', Newspaper] ] as const;
export default function PlatformServices() {
  return <nav aria-label="Serviços AfriGlobal" className="grid grid-cols-2 sm:grid-cols-4 gap-2">{services.map(([path, label, Icon]) => <Button key={path} asChild variant="outline" className="h-auto min-h-12 whitespace-normal justify-start text-left"><Link to={path}><Icon className="shrink-0" /><span>{label}</span></Link></Button>)}</nav>;
}