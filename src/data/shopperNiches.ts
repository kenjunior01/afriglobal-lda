import { Shirt, Smartphone, Car, Sparkles, Sofa, HardHat, Baby, Boxes, Dumbbell, Stethoscope, Gem, Tractor } from 'lucide-react';

export const shopperNiches = [
  { id: 'moda', label: 'Moda e calçado', icon: Shirt },
  { id: 'electronica', label: 'Electrónica', icon: Smartphone },
  { id: 'auto', label: 'Peças auto', icon: Car },
  { id: 'beleza', label: 'Beleza e cabelo', icon: Sparkles },
  { id: 'casa', label: 'Casa e mobília', icon: Sofa },
  { id: 'construcao', label: 'Construção', icon: HardHat },
  { id: 'bebe', label: 'Bebé e criança', icon: Baby },
  { id: 'atacado', label: 'Revenda / atacado', icon: Boxes },
  { id: 'desporto', label: 'Desporto', icon: Dumbbell },
  { id: 'saude', label: 'Saúde e equipamento', icon: Stethoscope },
  { id: 'joias', label: 'Joias e relógios', icon: Gem },
  { id: 'agro', label: 'Agro e máquinas', icon: Tractor },
] as const;

export const nicheLabel = (id: string) => shopperNiches.find((n) => n.id === id)?.label ?? id;
