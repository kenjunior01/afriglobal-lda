import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Camera, ImagePlus, MapPin, Radar, ExternalLink, X } from 'lucide-react';
import { signShopperMedia } from '@/lib/shopperMedia';
import ShopperLocationButton from './ShopperLocationButton';
import LocationConfirmation from './LocationConfirmation';
import type { ConfirmedLocation } from '@/lib/location-confirmation';
import type { Tables } from '@/integrations/supabase/types';

type Shopper = Tables<'shoppers'>;

const ShopperProfileEditor = ({ me, userId, onSaved }: { me: Shopper; userId: string; onSaved: () => void }) => {
  const [bio, setBio] = useState(me.bio || '');
  const [isPublic, setIsPublic] = useState(me.public_profile);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState<{ key: string; location: ConfirmedLocation | null; loading: boolean; error: boolean }>();
  const [revision, setRevision] = useState(0);
  const confirmationKey = `${userId}:${me.id}:${revision}`;
  useEffect(() => {
    let cancelled = false;
    setConfirmation({ key: confirmationKey, location: null, loading: true, error: false });
    async function loadConfirmation() {
      try {
        const { data, error } = await supabase.from('shopper_checkins').select('country_name,city,created_at').eq('shopper_id', me.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
        if (!cancelled) setConfirmation({ key: confirmationKey, location: data ? { country_name: data.country_name, city: data.city, checked_at: data.created_at } : null, loading: false, error: !!error });
      } catch { if (!cancelled) setConfirmation({ key: confirmationKey, location: null, loading: false, error: true }); }
    }
    void loadConfirmation();
    return () => { cancelled = true; };
  }, [confirmationKey, me.id]);
  const currentConfirmation = confirmation?.key === confirmationKey ? confirmation : undefined;

  useEffect(() => { signShopperMedia([me.avatar_path || '', ...me.gallery_paths]).then(setUrls); }, [me.avatar_path, me.gallery_paths]);

  const upload = async (f: File, kind: string) => {
    const path = `${userId}/${kind}-${Date.now()}.${f.name.split('.').pop() || 'jpg'}`;
    const { error } = await supabase.storage.from('shopper-public').upload(path, f);
    if (error) throw error;
    return path;
  };
  const save = async (patch: Partial<Shopper>) => {
    setBusy(true);
    const { error } = await supabase.from('shoppers').update(patch).eq('id', me.id);
    setBusy(false);
    if (error) return toast.error('Não foi possível guardar');
    toast.success('Perfil atualizado'); onSaved();
  };
  const onAvatar = async (f?: File) => { if (!f) return; try { await save({ avatar_path: await upload(f, 'avatar') }); } catch { toast.error('Foto inválida (máx. 5 MB)'); } };
  const onGallery = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = 6 - me.gallery_paths.length;
    if (room <= 0) return toast.error('Máximo de 6 fotos');
    try {
      const paths = await Promise.all(Array.from(files).slice(0, room).map((f) => upload(f, 'gal')));
      await save({ gallery_paths: [...me.gallery_paths, ...paths] });
    } catch { toast.error('Foto inválida (máx. 5 MB)'); }
  };
  const removeGal = async (p: string) => {
    await supabase.storage.from('shopper-public').remove([p]);
    save({ gallery_paths: me.gallery_paths.filter((x) => x !== p) });
  };

  return (
    <section className="rounded-3xl bg-card border border-border/60 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-foreground">O meu perfil público</h2>
        <Link to={`/compras/shopper/${me.id}`} className="text-xs text-primary flex items-center gap-1">Ver perfil <ExternalLink className="w-3 h-3" /></Link>
      </div>
      <div className="flex items-center gap-4">
        <label className="relative w-20 h-20 rounded-2xl bg-muted overflow-hidden cursor-pointer flex items-center justify-center shrink-0">
          {me.avatar_path && urls[me.avatar_path] ? <img src={urls[me.avatar_path]} alt="Foto de perfil" className="w-full h-full object-cover" /> : <Camera className="w-6 h-6 text-muted-foreground" />}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => onAvatar(e.target.files?.[0])} />
        </label>
        <div className="text-xs text-muted-foreground space-y-1">
          <p>Foto de perfil (opcional). Uma cara visível aumenta a confiança.</p>
          <p>Não inclua moradas, documentos ou localização do alojamento nas fotos.</p>
        </div>
      </div>
      <LocationConfirmation location={currentConfirmation?.location} loading={!currentConfirmation || currentConfirmation.loading} error={currentConfirmation?.error} />
      <ShopperLocationButton onConfirmed={() => { setRevision(value => value + 1); onSaved(); }} />
      <p className="text-xs text-muted-foreground">País e cidade aproximada; nunca posição exata ou distrito. A confirmação anterior continua visível se desligar a localização.</p>
      <div>
        <p className="text-xs font-medium text-foreground mb-2">Galeria (até 6 fotos: compras entregues, lojas, mercadoria)</p>
        <div className="grid grid-cols-3 gap-2">
          {me.gallery_paths.map((p) => (
            <div key={p} className="relative aspect-square rounded-xl overflow-hidden bg-muted">
              {urls[p] && <img src={urls[p]} alt="" className="w-full h-full object-cover" />}
              <button type="button" aria-label="Remover" onClick={() => removeGal(p)} className="absolute top-1 right-1 w-6 h-6 rounded-full bg-background/90 flex items-center justify-center"><X className="w-3 h-3" /></button>
            </div>
          ))}
          {me.gallery_paths.length < 6 && (
            <label className="aspect-square rounded-xl border-2 border-dashed border-border flex items-center justify-center cursor-pointer">
              <ImagePlus className="w-5 h-5 text-muted-foreground" />
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onGallery(e.target.files)} />
            </label>
          )}
        </div>
      </div>
      <Textarea maxLength={500} placeholder="Sobre si" value={bio} onChange={(e) => setBio(e.target.value)} />
      <label className="flex items-center justify-between text-sm text-foreground">Mostrar fotos no perfil público <Switch checked={isPublic} onCheckedChange={(v) => { setIsPublic(v); save({ public_profile: v }); }} /></label>
      <Button type="button" className="w-full rounded-full" disabled={busy} onClick={() => save({ bio: bio || null })}>Guardar</Button>
    </section>
  );
};

export default ShopperProfileEditor;
