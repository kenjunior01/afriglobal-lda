import PageShell from '@/components/PageShell';
import CargoGuide from '@/components/CargoGuide';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { prohibitedItems } from '@/data/prohibited';
import { Link } from 'react-router-dom';
import { useLang } from '@/contexts/LanguageContext';
import { useEnglishCopy } from '@/lib/english-copy';
import { Button } from '@/components/ui/button';
import { UserRound, Calculator, ShoppingBag, MessageCircle, FileText, ShieldCheck } from 'lucide-react';

const faq = [
  ['Qual o peso máximo por volume?', 'Até 150 kg por volume. Envelopes de documentos até 500 g.'],
  ['Como funciona o personal shopper?', 'Escolhe uma viagem, reserva kg, o shopper compra, entrega no nosso armazém, inspecionamos e entregamos na sua cidade.'],
  ['Como é calculado o custo total?', 'Produto + frete do shopper por kg + alfândega estimada + IVA 16% + seguro opcional.'],
  ['E se o artigo chegar com problema?', 'Contacte a equipa na conversa do pedido com a referência e comprovativos. Consulte os termos aplicáveis.'],
  ['Como pago?', 'Combine o pagamento com as partes e a equipa e guarde os acordos e comprovativos na plataforma. Um comprovativo por si só não confirma pagamento.'],
];

const GuidePage = () => {
  const { lang } = useLang();
  const tr = useEnglishCopy();
  const en = lang === 'en';
  const tutorial = [
    { icon: UserRound, title: en ? 'Create your account' : 'Criar a sua conta', body: en ? 'Register as a customer, shopper or seller. Shopper and seller verification is separate; identity photos are not needed for ordinary customer registration.' : 'Escolha cliente, shopper ou vendedor. A verificação de shopper e vendedor é separada; clientes comuns não precisam de fotos de identidade para criar conta.', path: '/auth' },
    { icon: Calculator, title: en ? 'Request a quote' : 'Pedir uma proposta', body: en ? 'Use Quote to estimate freight, or Business for a commercial proposal. Sign in before sending. Send the details in the platform and continue with the team in Messages.' : 'Use Cotar para estimar frete ou Empresas para uma proposta comercial. Entre antes de enviar. Envie os dados na plataforma e continue com a equipa em Mensagens.', path: '/cotar' },
    { icon: ShoppingBag, title: en ? 'Shop with shoppers or sellers' : 'Comprar com shoppers e vendedores', body: en ? 'Choose an open shopper trip or a market product, enter quantity and destination, then send the order. Keep price agreements in its private conversation.' : 'Escolha uma viagem aberta ou um produto do Mercado, indique quantidade e destino e envie o pedido. Guarde os acordos de preço na conversa privada do pedido.', path: '/compras' },
    { icon: MessageCircle, title: en ? 'Messages, contacts and voice' : 'Mensagens, contactos e voz', body: en ? 'Open Messages from an order. For a direct conversation, exchange contact codes privately. Use the microphone to record, stop, review the attachment and press Send. You can also attach images, PDFs or audio up to 10 MB.' : 'Abra Mensagens a partir de um pedido. Para conversar directamente, troquem códigos de contacto em privado. Grave no microfone, pare, reveja o anexo e toque em Enviar. Pode anexar imagens, PDF ou áudio até 10 MB.', path: '/mensagens' },
    { icon: FileText, title: en ? 'Save an order summary' : 'Guardar a nota de encomenda', body: en ? 'In an order conversation, select the document icon. Download the PDF or attach it to the chat. The summary is not a tax invoice, receipt, payment confirmation or acceptance.' : 'Na conversa de um pedido, abra o ícone de documento. Descarregue o PDF ou anexe-o ao chat. O resumo não é fatura fiscal, recibo, confirmação de pagamento ou aceitação.', path: '/mensagens' },
    { icon: ShieldCheck, title: en ? 'Track safely and use AI' : 'Acompanhar com segurança e usar IA', body: en ? 'Track shipments using the shipment code. Shopper location is only a dated last confirmation, not live tracking. AI can check your authorized orders; it cannot change orders or confirm payments. Report suspicious messages using the flag.' : 'Rastreie envios pelo código. A localização do shopper é apenas a última confirmação datada, não rastreio contínuo. A IA consulta pedidos autorizados, mas não altera pedidos nem confirma pagamentos. Denuncie mensagens suspeitas na bandeira.', path: '/ia' },
  ];
  const answers = en ? [
    ['What is the maximum weight per package?', 'Up to 150 kg per package. Document envelopes up to 500 g.'],
    ['How does a personal shopper work?', 'Choose a trip, reserve kg and place an order. The shopper purchases and hands the goods to the warehouse for inspection and delivery.'],
    ['How is the total estimated?', 'Product + shopper freight per kg + estimated customs + VAT at 16% + optional insurance.'],
    ['What if there is a problem?', 'Contact the team through the order conversation with your reference and evidence. Consult the applicable terms.'],
    ['How do I pay?', 'Agree payment with the parties and team, and keep the terms and supporting documents in the platform. A supporting document alone does not confirm payment.'],
  ] : faq;
  return <PageShell title={en ? 'User tutorial' : 'Tutorial de uso'}>
    <div className="container mx-auto px-4 max-w-2xl py-5 space-y-5">
      <div className="space-y-5">{tutorial.map(({ icon: Icon, title, body, path }, index) => <section key={title} className="border-b border-border py-4"><div className="flex items-center gap-3"><Icon className="h-5 w-5 shrink-0 text-secondary" /><h2 className="font-display text-lg font-semibold">{index + 1}. {title}</h2></div><p className="text-sm text-muted-foreground mt-2 leading-relaxed">{body}</p><Button asChild variant="link" className="px-0"><Link to={path}>{en ? 'Open' : 'Abrir'} · {title}</Link></Button></section>)}</div>
      <Accordion type="single" collapsible className="border-b border-border px-0">
        {answers.map(([q, a]) => (
          <AccordionItem key={q} value={q}><AccordionTrigger className="text-sm text-left">{q}</AccordionTrigger><AccordionContent className="text-sm text-muted-foreground">{a}</AccordionContent></AccordionItem>
        ))}
      </Accordion>
      <div className="border-b border-border py-4">
        <p className="font-display font-semibold mb-2 text-foreground">{en ? 'Cargo types' : 'Tipos de carga'}</p>
        <CargoGuide trigger={<Button variant="outline">{en ? 'Open cargo guide' : 'Abrir guia de cargas'}</Button>} />
      </div>
      <div className="py-4">
        <p className="font-display font-semibold mb-2 text-foreground">{tr('Itens proibidos')}</p>
        <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-0.5">{prohibitedItems.map((x) => <li key={x}>{tr(x)}</li>)}</ul>
      </div>
    </div>
  </PageShell>;
};
export default GuidePage;
