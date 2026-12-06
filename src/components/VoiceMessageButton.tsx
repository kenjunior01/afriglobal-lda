import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { useEnglishCopy } from '@/lib/english-copy';
import { validateConversationFile } from '@/lib/conversations';

export default function VoiceMessageButton({ disabled, onRecorded }: { disabled: boolean; onRecorded: (file: File) => void }) {
  const tr = useEnglishCopy();
  const [recording, setRecording] = useState(false);
  const [starting, setStarting] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; if (recorder.current?.state === 'recording') recorder.current.stop(); stream.current?.getTracks().forEach(track => track.stop()); clearTimeout(timer.current); }; }, []);
  async function start() {
    if (starting) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return toast.error(tr('Gravação indisponível. Pode anexar um ficheiro de áudio.'));
    try {
      setStarting(true);
      const source = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) { source.getTracks().forEach(track => track.stop()); return; }
      stream.current = source;
      const type = ['audio/webm', 'audio/mp4', 'audio/ogg'].find(value => MediaRecorder.isTypeSupported(value));
      const capture = new MediaRecorder(source, type ? { mimeType: type } : undefined);
      recorder.current = capture;
      const chunks: Blob[] = [];
      capture.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      capture.onstop = () => {
        source.getTracks().forEach(track => track.stop()); clearTimeout(timer.current);
        if (!alive.current) return;
        setRecording(false);
        const mime = capture.mimeType.split(';')[0];
        const file = new File(chunks, `voice-${Date.now()}.${mime.split('/')[1] || 'webm'}`, { type: mime });
        if (validateConversationFile(file)) onRecorded(file); else toast.error(tr('Use imagem, PDF ou áudio até 10 MB.'));
      };
      capture.start(); setRecording(true);
      timer.current = setTimeout(() => { if (capture.state === 'recording') capture.stop(); }, 120000);
    } catch { stream.current?.getTracks().forEach(track => track.stop()); toast.error(tr('Microfone não autorizado ou indisponível.')); }
    finally { if (alive.current) setStarting(false); }
  }
  return <Button type="button" size="icon" variant={recording ? 'destructive' : 'ghost'} disabled={starting || (disabled && !recording)} title={tr(recording ? 'Parar gravação' : 'Gravar mensagem de voz')} aria-label={tr(recording ? 'Parar gravação' : 'Gravar mensagem de voz')} onClick={() => recording ? recorder.current?.stop() : start()}>{recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}</Button>;
}