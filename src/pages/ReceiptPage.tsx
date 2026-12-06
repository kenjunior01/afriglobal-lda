import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import BrandLogo from '@/components/BrandLogo';
import { useEnglishCopy } from '@/lib/english-copy';
import { useLang } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import type { Tables } from '@/integrations/supabase/types';
import './ReceiptDocument.css';

const ReceiptPage = () => {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const { user } = useAuth();
  const { id } = useParams();
  const [pickup, setPickup] = useState<Tables<'pickup_requests'> | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let active = true;
    setPickup(null);
    setErr(false);
    if (!id || !user) return;
    supabase.from('pickup_requests').select('*').eq('id', id).maybeSingle().then(({ data, error }) => {
      if (!active) return;
      if (error || !data) setErr(true);
      else setPickup(data);
    });
    return () => { active = false; };
  }, [id, user]);

  if (err || !user) return <p className="p-8 text-center text-muted-foreground">{tr('Pedido indisponível ou sem acesso.')}</p>;
  if (!pickup) return null;

  const locale = lang === 'en' ? 'en-GB' : 'pt-MZ';
  const value = (entry: string | null | undefined) => entry?.trim() || tr('A confirmar');
  const total = pickup.final_price_mzn ?? pickup.estimate_mzn;
  const priceLabel = tr(pickup.final_price_mzn != null ? 'Preço final (MZN)' : 'Estimativa (MZN)');
  const quantity = pickup.quantity == null ? tr('A confirmar') : String(pickup.quantity);
  const weightAndSize = [pickup.weight_kg == null ? '' : `${pickup.weight_kg} kg`, pickup.dimensions || ''].filter(Boolean).join(' · ') || tr('A confirmar');
  const pickupDetails = [pickup.pickup_address?.trim() || '', pickup.pickup_date || ''].filter(Boolean).join(' · ') || tr('A confirmar');
  const date = new Date(pickup.created_at).toLocaleDateString(locale, { timeZone: 'Africa/Maputo', day: '2-digit', month: 'long', year: 'numeric' });

  return (
    <main className="receipt-page">
      <article className="receipt-document" aria-label={lang === 'en' ? 'Order summary' : 'Resumo da encomenda'}>
        <header className="receipt-document__masthead">
          <div className="receipt-document__brand"><BrandLogo variant="compact" animated={false} /></div>
          <div className="receipt-document__identification">
            <p className="receipt-document__eyebrow">{lang === 'en' ? 'AfriGlobal order summary' : 'Resumo de encomenda AfriGlobal'}</p>
            <h1 className="receipt-document__title">{tr('Nota de encomenda')}</h1>
            <p className="receipt-document__reference">{pickup.tracking_code}</p>
          </div>
        </header>

        <div className="receipt-document__content">
          <section className="receipt-document__metadata" aria-label={lang === 'en' ? 'Order reference and date' : 'Referência e data do pedido'}>
            <div><span className="receipt-document__label">{lang === 'en' ? 'Shipment reference' : 'Referência do envio'}</span><strong className="receipt-document__value">{pickup.tracking_code}</strong></div>
            <div><span className="receipt-document__label">{lang === 'en' ? 'Request date' : 'Data do pedido'}</span><strong className="receipt-document__value">{date}</strong></div>
          </section>

          <section className="receipt-document__section">
            <h2 className="receipt-document__section-title">{lang === 'en' ? 'Route' : 'Percurso'}</h2>
            <div className="receipt-document__route">
              <div><span className="receipt-document__label">{tr('Origem')}</span><strong className="receipt-document__value">{value(pickup.origin)}</strong></div>
              <ArrowRight className="receipt-document__route-arrow" aria-hidden="true" />
              <div><span className="receipt-document__label">{tr('Destino')}</span><strong className="receipt-document__value">{value(pickup.destination)}</strong></div>
            </div>
          </section>

          <section className="receipt-document__section">
            <h2 className="receipt-document__section-title">{lang === 'en' ? 'People' : 'Pessoas'}</h2>
            <div className="receipt-document__people">
              <div className="receipt-document__detail"><span className="receipt-document__label">{tr('Cliente')}</span><strong className="receipt-document__value">{value(pickup.contact_name)}<br />{value(pickup.contact_phone)}</strong></div>
              <div className="receipt-document__detail"><span className="receipt-document__label">{tr('Destinatário')}</span><strong className="receipt-document__value">{value(pickup.receiver_name)}<br />{value(pickup.receiver_phone)}</strong></div>
            </div>
          </section>

          <section className="receipt-document__section">
            <h2 className="receipt-document__section-title">{lang === 'en' ? 'Goods and collection' : 'Mercadoria e recolha'}</h2>
            <div className="receipt-document__people">
              <div className="receipt-document__detail"><span className="receipt-document__label">{tr('Mercadoria')}</span><strong className="receipt-document__value">{value(pickup.description)} · {quantity}</strong></div>
              <div className="receipt-document__detail"><span className="receipt-document__label">{lang === 'en' ? 'Weight and dimensions' : 'Peso e dimensões'}</span><strong className="receipt-document__value">{weightAndSize}</strong></div>
              <div className="receipt-document__detail"><span className="receipt-document__label">{tr('Recolha')}</span><strong className="receipt-document__value">{pickupDetails}</strong></div>
            </div>
          </section>

          <section className="receipt-document__amount" aria-label={lang === 'en' ? 'Price estimate or final price' : 'Estimativa ou preço final'}>
            <div><span className="receipt-document__label">{priceLabel}</span><strong className="receipt-document__value">{total != null ? `${Number(total).toLocaleString(locale)} MZN` : tr('A confirmar')}</strong></div>
            <span className="receipt-document__label">{pickup.final_price_mzn != null ? (lang === 'en' ? 'Confirmed amount' : 'Valor confirmado') : (lang === 'en' ? 'Estimate' : 'Estimativa')}</span>
          </section>

          <p className="receipt-document__notice">{tr('Resumo do pedido. Não é fatura fiscal, recibo nem confirmação de pagamento ou aceitação. Frete e valores finais sujeitos a confirmação.')}</p>
        </div>
      </article>

      <div className="receipt-document__actions">
        <Button className="w-full" onClick={() => window.print()}>{lang === 'en' ? 'Print / save PDF' : 'Imprimir / guardar PDF'}</Button>
      </div>
    </main>
  );
};

export default ReceiptPage;