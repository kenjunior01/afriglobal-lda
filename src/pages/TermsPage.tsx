import PageShell from '@/components/PageShell';
import { company } from '@/config/company';
import { conversationNotice } from '@/lib/conversations';

const sections = [
  ['Conversas e comprovativos', conversationNotice],
  ['Evidência e pagamentos', 'Mensagens e anexos são privados e acessíveis apenas aos participantes autorizados e à equipa de apoio, quando necessário. Enviar um comprovativo não confirma o pagamento. Não partilhe documentos de identidade nas conversas.'],
  ['Serviço', `${company.name} transporta mercadorias em Moçambique e recebe compras de personal shoppers verificados no seu armazém para inspeção e entrega.`],
  ['Personal shoppers', 'Os shoppers são independentes. A Afri Global verifica identidade e inspeciona os artigos recebidos, mas não é vendedora dos produtos.'],
  ['Itens proibidos', 'Não aceitamos armas, drogas, explosivos, contrafeitos, dinheiro ou outros itens proibidos por lei.'],
  ['Disputas', 'O cliente pode abrir uma disputa até 48 horas após a entrega, com fotos e descrição do problema.'],
  ['Reembolsos', 'Se a disputa for aceite (artigo danificado no transporte, perdido ou diferente do inspecionado), o valor do serviço de transporte é reembolsado. Com seguro opcional, também o valor declarado do produto.'],
  ['Alfândega', 'Taxas alfandegárias mostradas na calculadora são estimativas. O valor final é fixado pela Autoridade Tributária.'],
  ['Privacidade', 'Os seus dados servem apenas para executar o serviço. A localização dos shoppers mostra só país e cidade.'],
];

const TermsPage = () => (
  <PageShell title="Termos e reembolsos">
    <div className="container mx-auto px-4 max-w-2xl py-5 space-y-3">
      {sections.map(([t, d]) => (
        <section key={t} className="rounded-3xl bg-card border border-border/60 p-4"><h2 className="font-display font-semibold text-foreground">{t}</h2><p className="text-sm text-muted-foreground mt-1">{d}</p></section>
      ))}
      <p className="text-[11px] text-muted-foreground">Versão provisória — a rever pela empresa.</p>
    </div>
  </PageShell>
);
export default TermsPage;
