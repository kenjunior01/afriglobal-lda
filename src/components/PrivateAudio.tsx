import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from './ui/button';
import { useEnglishCopy } from '@/lib/english-copy';
export default function PrivateAudio({ path }: { path: string }) {
  const tr = useEnglishCopy();
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { let alive = true; setUrl(''); setFailed(false); supabase.storage.from('conversation-files').createSignedUrl(path, 300).then(({ data, error }) => { if (!alive) return; if (error || !data) setFailed(true); else setUrl(data.signedUrl); }); return () => { alive = false; }; }, [path, attempt]);
  return failed ? <Button variant="outline" size="sm" onClick={() => setAttempt(value => value + 1)}>{tr('Voltar a abrir áudio')}</Button> : url ? <audio controls preload="none" src={url} className="max-w-full w-60" onError={() => setFailed(true)} aria-label={tr('Mensagem de voz')} /> : <span className="text-xs">{tr('A carregar áudio…')}</span>;
}