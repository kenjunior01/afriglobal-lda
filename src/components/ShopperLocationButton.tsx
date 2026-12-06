import { useEnglishCopy } from '@/lib/english-copy';
import { useEffect, useRef, useState } from 'react';
import { Radar } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { coarseLocationRequest, locationPermissionError } from '@/lib/shopper-location';

export default function ShopperLocationButton({ tripId, onConfirmed }: { tripId?: string; onConfirmed: () => void }) {
  const tr = useEnglishCopy();
  const { user } = useAuth();
  const owner = useRef(user?.id); owner.current = user?.id;
  const mounted = useRef(true);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  function confirm() {
    if (!navigator.geolocation) return toast.error(tr("Localização indisponível neste dispositivo"));
    const requestedBy = user?.id;
    if (!requestedBy || busy) return;
    const active = () => mounted.current && owner.current === requestedBy;
    setBusy(true);
    navigator.geolocation.getCurrentPosition(async pos => {
      if (!active()) return;
      const body = coarseLocationRequest({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
      if (!body) { setBusy(false); return toast.error(tr("Localização imprecisa. Tente novamente num local seguro.")); }
      try {
        const { data, error } = await supabase.functions.invoke('shopper-checkin', { body: { ...body, ...(tripId ? { trip_id: tripId } : {}) } });
        if (!active()) return;
        if (error || data?.error) return toast.error(tr("Não foi possível confirmar. A confirmação anterior não muda."));
        setOpen(false);
        toast.success(tr("Localização aproximada confirmada"));
        onConfirmed();
      } catch { if (active()) toast.error(tr("Não foi possível confirmar. Tente novamente.")); }
      finally { if (active()) setBusy(false); }
    }, error => { if (active()) { setBusy(false); toast.error(tr(locationPermissionError(error.code))); } }, { enableHighAccuracy: false, maximumAge: 0, timeout: 15000 });
  }
  return <>
    <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => setOpen(true)} className="h-auto min-h-9 whitespace-normal text-left"><Radar className="mr-1 h-4 w-4 shrink-0" />{busy ? tr("A confirmar…") : tr("Confirmar localização")}</Button>
    <Dialog open={open} onOpenChange={value => { if (!busy) setOpen(value); }}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogHeader><DialogTitle>{tr("Partilhar localização aproximada?")}</DialogTitle><DialogDescription>{tr("Uma confirmação única, apenas quando autorizar.")}</DialogDescription></DialogHeader>
        <ul className="space-y-2 text-sm text-foreground">
          <li>{tr("O público vê apenas país, cidade aproximada e data/hora da confirmação; nunca coordenadas ou distrito.")}</li>
          <li>{tr("As coordenadas são arredondadas antes do envio e usadas para identificar a cidade; não guardamos coordenadas exatas.")}</li>
          <li>{tr("Não acompanha movimentos em segundo plano. Desligar a localização não apaga a confirmação anterior.")}</li>
          <li>{tr("Ao mudar de cidade ou país, confirme novamente. Não partilhe morada, hotel, itinerário detalhado ou documentos no perfil.")}</li>
        </ul>
        <div className="flex flex-wrap justify-end gap-2"><Button type="button" variant="ghost" disabled={busy} onClick={() => setOpen(false)}>{tr("Cancelar")}</Button><Button type="button" disabled={busy} onClick={confirm}>{busy ? tr("A confirmar…") : tr("Autorizar confirmação")}</Button></div>
      </DialogContent>
    </Dialog>
  </>;
}