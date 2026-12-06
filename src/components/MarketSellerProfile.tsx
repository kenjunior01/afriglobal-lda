import { BadgeCheck, Store, MapPin, Package } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { useEnglishCopy } from '@/lib/english-copy';
import { sellerKindLabel } from '@/data/market';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import LocationConfirmation from '@/components/LocationConfirmation';
import ProfileConversationButton from '@/components/ProfileConversationButton';
import type { Database } from '@/integrations/supabase/types';

type Seller = Database['public']['Functions']['market_sellers_public']['Returns'][number];
export default function MarketSellerProfile({ seller, onClose }: { seller: Seller | null; onClose: () => void }) {
  const { lang } = useLang();
  const tr = useEnglishCopy();
  return <Dialog open={!!seller} onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="max-w-lg max-h-[85dvh] overflow-y-auto">
      {seller && <>
        <DialogHeader><Store className="h-9 w-9 text-primary mb-2" /><DialogTitle className="break-words text-2xl">{seller.display_name}</DialogTitle></DialogHeader>
        <p className="flex items-center gap-2 text-sm text-primary"><BadgeCheck className="h-4 w-4" />{tr(sellerKindLabel[seller.kind])} · {lang === 'en' ? 'Verified' : 'Verificado'}</p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{seller.province}</p>
        {seller.bio && <p className="text-sm whitespace-pre-line break-words">{seller.bio}</p>}
        <p className="flex gap-2 items-center text-sm"><Package className="h-4 w-4 text-primary" />{seller.delivered} {lang === 'en' ? 'completed deliveries' : 'entregas concluídas'}</p>
        <p className="text-xs text-muted-foreground">{lang === 'en' ? 'Member since' : 'Membro desde'} {new Date(seller.member_since).toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-MZ', { month: 'long', year: 'numeric' })}</p>
        <LocationConfirmation location={seller.gps_verified_at ? { checked_at: seller.gps_verified_at, province: seller.gps_province } : null} />
        <ProfileConversationButton profileId={seller.id} kind="seller" name={seller.display_name} />
      </>}
    </DialogContent>
  </Dialog>;
}