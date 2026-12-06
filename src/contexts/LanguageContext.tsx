import { createContext, useContext, useState, ReactNode } from 'react';

export type Lang = 'pt' | 'en';

const dict = {
  pt: {
    deliverTo: 'Entregar em', morning: 'Bom dia', afternoon: 'Boa tarde', evening: 'Boa noite',
    home: 'Início', track: 'Rastrear', quote: 'Cotar', business: 'Empresas', shoppers: 'Compras', account: 'Conta',
    notifications: 'Notificações', noNotifications: 'Sem notificações por agora.', markAllRead: 'Marcar como lidas',
    myAccount: 'A minha conta', myShipments: 'Os meus envios', addShipment: 'Adicionar envio',
    addShipmentHint: 'Introduza o código de rastreio e o telefone do remetente ou destinatário.',
    trackingCode: 'Código de rastreio', phone: 'Telefone', add: 'Adicionar', signOut: 'Sair',
    noShipments: 'Ainda não tem envios associados à sua conta.', signInPrompt: 'Entre para ver os seus envios e receber avisos.',
    signIn: 'Entrar', linked: 'Envio associado à sua conta.', notFound: 'Código ou telefone não corresponde.',
    enableAlerts: 'Ativar alertas no telemóvel', alertsOn: 'Alertas ativos', newQuote: 'Nova cotação', details: 'Ver detalhes',
    active: 'Em curso', delivered: 'Entregues', total: 'Total',
  },
  en: {
    deliverTo: 'Deliver to', morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening',
    home: 'Home', track: 'Track', quote: 'Quote', business: 'Business', shoppers: 'Shoppers', account: 'Account',
    notifications: 'Notifications', noNotifications: 'No notifications yet.', markAllRead: 'Mark all as read',
    myAccount: 'My account', myShipments: 'My shipments', addShipment: 'Add shipment',
    addShipmentHint: 'Enter the tracking code and the sender or receiver phone number.',
    trackingCode: 'Tracking code', phone: 'Phone', add: 'Add', signOut: 'Sign out',
    noShipments: 'No shipments linked to your account yet.', signInPrompt: 'Sign in to see your shipments and get alerts.',
    signIn: 'Sign in', linked: 'Shipment linked to your account.', notFound: 'Code or phone does not match.',
    enableAlerts: 'Enable phone alerts', alertsOn: 'Alerts on', newQuote: 'New quote', details: 'View details',
    active: 'Active', delivered: 'Delivered', total: 'Total',
  },
} as const;

export type TKey = keyof typeof dict.pt;

export const statusText: Record<Lang, Record<string, string>> = {
  pt: { pending: 'Pendente', collected: 'Recolhido', in_transit: 'Em trânsito', arrived_hub: 'No armazém', out_for_delivery: 'Em entrega', delivered: 'Entregue', returned: 'Devolvido' },
  en: { pending: 'Pending', collected: 'Collected', in_transit: 'In transit', arrived_hub: 'At hub', out_for_delivery: 'Out for delivery', delivered: 'Delivered', returned: 'Returned' },
};

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string }>({
  lang: 'pt', setLang: () => {}, t: (k) => dict.pt[k],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = localStorage.getItem('lang');
    const l: Lang = stored === 'pt' ? 'pt' : 'en';
    document.documentElement.lang = l;
    return l;
  });
  const setLang = (l: Lang) => { localStorage.setItem('lang', l); document.documentElement.lang = l; setLangState(l); };
  return <Ctx.Provider value={{ lang, setLang, t: (k) => dict[lang][k] }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
