import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '@afriglobal/ui/components/ui/Avatar';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { Separator } from '@afriglobal/ui/components/ui/Separator';
import { cn, formatRelativeTime } from '@afriglobal/ui/lib/utils';
import { Search, MessageSquare, Send, Paperclip, X, Check, Clock, AlertCircle, ChevronLeft, Plus, DollarSign, Shield, FileText, Download, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/hooks/useAuthStore';
import { toast } from 'sonner';
import { FileUpload } from '@afriglobal/ui/components/ui/FileUpload';
import { Input } from '@afriglobal/ui/components/ui/Input';

interface Conversation {
  id: string;
  dealId?: string;
  opportunityId?: string;
  participants: { userId: string; name: string; avatar?: string; company: string; role: string }[];
  lastMessage?: { content: string; senderId: string; createdAt: string };
  unreadCount: number;
  updatedAt: string;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: 'text' | 'file' | 'payment_proof' | 'system' | 'proposal';
  attachments: MessageAttachment[];
  readBy: string[];
  createdAt: string;
}

interface MessageAttachment {
  id: string;
  messageId: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}

const typeLabels: Record<string, { label: string; color: string }> = {
  buy: { label: 'Procuro', color: 'destructive' },
  sell: { label: 'Ofereço', color: 'success' },
  partnership: { label: 'Parceria', color: 'primary' },
  investment: { label: 'Investimento', color: 'warning' },
  service: { label: 'Serviço', color: 'info' },
};

const urgencyLabels: Record<string, { label: string; color: string }> = {
  low: { label: 'Baixa', color: 'muted' },
  medium: { label: 'Média', color: 'warning' },
  high: { label: 'Alta', color: 'destructive' },
};

const countriesData: Record<string, string> = {
  MZ: 'Moçambique', AO: 'Angola', ZA: 'África do Sul', KE: 'Quénia',
  GH: 'Gana', NG: 'Nigéria', RW: 'Ruanda', TZ: 'Tanzânia',
  UG: 'Uganda', ZW: 'Zimbabué', ZM: 'Zâmbia', MW: 'Malawi',
  BW: 'Botswana', NA: 'Namíbia', SZ: 'Eswatini', LS: 'Lesoto',
  MU: 'Maurícia', SC: 'Seicheles', KM: 'Comores', CV: 'Cabo Verde',
  ST: 'São Tomé e Príncipe', GW: 'Guiné-Bissau', GN: 'Guiné',
  SL: 'Serra Leoa', LR: 'Libéria', CI: 'Costa do Marfim',
  BF: 'Burkina Faso', ML: 'Mali', NE: 'Níger', TD: 'Chade',
  CF: 'Rep. Centro-Africana', CG: 'Congo', CD: 'RD Congo',
  GA: 'Gabão', GQ: 'Guiné Equatorial', DJ: 'Djibuti',
  ER: 'Eritreia', ET: 'Etiópia', SO: 'Somália', SD: 'Sudão',
  SS: 'Sudão do Sul', EG: 'Egito', LY: 'Líbia', TN: 'Tunísia',
  DZ: 'Argélia', MA: 'Marrocos', MR: 'Mauritânia',
};

export function Chat() {
  const { dealId } = useParams<{ dealId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [showContact, setShowContact] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversation, isLoading: convLoading } = useQuery({
    queryKey: ['conversation', dealId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          participants:conversation_participants(
            user_id,
            user:profiles!conversation_participants_user_id_fkey(full_name, avatar_url),
            company:companies!profiles_company_id_fkey(name)
          ),
          last_message:messages!conversations_last_message_id_fkey(content, sender_id, created_at)
        `)
        .eq('id', dealId)
        .single();
      if (error) throw error;
      return data as Conversation;
    },
    enabled: !!dealId,
  });

  useEffect(() => {
    const fetchMessages = async () => {
      if (!dealId) return;
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', dealId)
        .order('created_at', { ascending: true });
      if (!error && data) setMessages(data);
      setLoading(false);
    };
    fetchMessages();

    const channel = supabase
      .channel(`messages:${dealId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${dealId}` }, (payload) => {
        setMessages(prev => [...prev, payload.new as any]);
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [dealId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() && attachments.length === 0) return;
    if (!profile) return;

    setSending(true);
    try {
      let attachmentUrls: string[] = [];
      if (attachments.length > 0) {
        // Upload attachments
        const uploads = attachments.map(async (file) => {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Date.now()}-${file.name}`;
          const { error: uploadError } = await supabase.storage
            .from('chat-attachments')
            .upload(`${dealId}/${fileName}`, file);
          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('chat-attachments')
            .getPublicUrl(`${dealId}/${fileName}`);
          return publicUrl;
        });
        attachmentUrls = await Promise.all(uploads);
      }

      const content = newMessage || (attachments.length > 0 ? `Enviou ${attachments.length} arquivo(s)` : '');

      const { error } = await supabase.from('messages').insert({
        conversation_id: dealId,
        sender_id: profile?.id,
        content,
        type: attachments.length > 0 ? 'file' : 'text',
        attachments: attachmentUrls.map(url => ({ url })),
      });

      if (error) throw error;

      setNewMessage('');
      setAttachments([]);
      toast.success('Mensagem enviada');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao enviar mensagem');
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = (files: File[]) => {
    setAttachments(prev => [...prev, ...files]);
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  if (convLoading || loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] min-h-[500px]">
        <div className="w-full lg:w-96 border-r bg-card flex flex-col">
          <div className="p-4 border-b">
            <h2 className="text-heading-sm font-semibold">Conversas</h2>
          </div>
          <ScrollArea className="flex-1">
            <div className="space-y-3 p-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse flex items-center gap-3 p-3">
                  <div className="h-10 w-10 rounded-full bg-muted" />
                  <div className="flex-1 space-y-1">
                    <div className="h-4 w-3/4 bg-muted rounded" />
                    <div className="h-3 w-1/2 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
        <div className="flex-1 flex items-center justify-center bg-muted/30">
          <div className="text-center">
            <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-heading-sm font-semibold mb-2">Carregando conversa...</h3>
          </div>
        </div>
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="flex h-[calc(100vh-200px)] min-h-[500px]">
        <div className="w-full lg:w-96 border-r bg-card flex flex-col">
          <div className="p-4 border-b">
            <h2 className="text-heading-sm font-semibold">Conversas</h2>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-8 text-center text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="font-medium">Nenhuma conversa</p>
              <p className="text-body-sm">Inicie uma conversa a partir de uma oportunidade</p>
            </div>
          </ScrollArea>
        </div>
        <div className="flex-1 flex items-center justify-center bg-muted/30">
          <div className="text-center">
            <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-heading-sm font-semibold mb-2">Conversa não encontrada</h3>
            <p className="text-body text-muted-foreground">A conversa solicitada não existe.</p>
            <Button asChild className="mt-4"><ChevronLeft className="h-4 w-4 mr-2" />Voltar às conversas</Button>
          </div>
        </div>
      </div>
    );
  }

  const otherParticipant = conversation.participants.find(p => p.userId !== profile?.id);
  const isBuyer = conversation.participants.find(p => p.userId === profile?.id)?.role === 'buyer';

  return (
    <div className="flex h-[calc(100vh-200px)] min-h-[500px]">
      {/* Sidebar */}
      <div className="w-full lg:w-96 border-r bg-card flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-heading-sm font-semibold">Conversas</h2>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4">
            <button
              onClick={() => navigate('/conversations')}
              className="w-full flex items-center gap-3 p-3 rounded-lg text-left hover:bg-accent transition-colors mb-4"
            >
              <ChevronLeft className="h-5 w-5" />
              <span className="font-medium">Voltar à lista</span>
            </button>
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="relative w-10 h-10">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={otherParticipant?.avatar} alt={otherParticipant?.name} />
                  <AvatarFallback name={otherParticipant?.name || 'U'} />
                </Avatar>
                {otherParticipant?.verification_level && (
                  <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <Badge variant={`verification${otherParticipant?.verification_level}` as any} className="text-xs">
                      N{otherParticipant?.verification_level}
                    </Badge>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium truncate">{otherParticipant?.name || 'Utilizador'}</h4>
                <p className="text-body-sm text-muted-foreground">{otherParticipant?.company}</p>
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <Avatar className="w-10 h-10">
              <AvatarImage src={otherParticipant?.avatar} alt={otherParticipant?.name} />
              <AvatarFallback name={otherParticipant?.name || 'U'} />
            </Avatar>
            <div className="min-w-0">
              <h3 className="font-semibold truncate">{otherParticipant?.name || 'Utilizador'}</h3>
              <p className="text-body-sm text-muted-foreground">{otherParticipant?.company}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon"><Phone className="h-5 w-5" /></Button>
            <Button variant="outline" size="icon"><Download className="h-5 w-5" /></Button>
            <Button variant="outline" size="icon"><Shield className="h-5 w-5" /></Button>
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((msg) => {
              const isOwn = msg.senderId === profile?.id;
              const sender = conversation.participants.find(p => p.userId === msg.senderId);
              return (
                <div key={msg.id} className={cn('flex gap-3', isOwn ? 'flex-row-reverse' : '')}>
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarImage src={sender?.avatar} />
                    <AvatarFallback name={sender?.name || 'U'} />
                  </Avatar>
                  <div className={cn('max-w-[70%]', isOwn ? 'text-right' : '')}>
                    {!isOwn && (
                      <p className="text-body-xs text-muted-foreground mb-1">{sender?.name}</p>
                    )}
                    <div className={cn('inline-block px-4 py-2 rounded-2xl', isOwn ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none')}>
                      {msg.type === 'file' && msg.attachments.length > 0 ? (
                        <div className="space-y-2">
                          {msg.attachments.map((att, idx) => (
                            <div key={idx} className="flex items-center gap-2 p-2 bg-background rounded-lg border">
                              <FileText className="h-5 w-5 text-muted-foreground" />
                              <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex-1 truncate">
                                {msg.content || `Arquivo ${idx + 1}`}
                              </a>
                              <Button variant="ghost" size="icon" onClick={() => window.open(att.url, '_blank')}>
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-body">{msg.content}</p>
                      )}
                    </div>
                    <p className={cn('text-body-xs text-muted-foreground mt-1', isOwn ? 'text-right' : '')}>
                      {formatRelativeTime(msg.createdAt)}
                      {isOwn && msg.readBy.length > 1 && <Check className="h-3 w-3 inline ml-1 text-primary" />}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
          <div className="p-4 border-t">
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={() => {}}><Plus className="h-5 w-5" /></Button>
              <FileUpload
                accept="image/*,application/pdf"
                maxSize={10 * 1024 * 1024}
                multiple
                onFilesChange={handleFileUpload}
                value={attachments}
                onRemove={handleRemoveAttachment}
                className="flex-1"
                disabled={sending}
              />
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
                placeholder="Escreva uma mensagem..."
                className="flex-1"
                disabled={sending}
              />
              <Button onClick={sendMessage} disabled={sending || (!newMessage.trim() && attachments.length === 0)}>
                <Send className="h-5 w-5" />
              </Button>
            </div>
            {attachments.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {attachments.map((file, index) => (
                  <Badge variant="outline" className="gap-1" key={index}>
                    <FileText className="h-3 w-3" />
                    {file.name}
                    <button onClick={() => handleRemoveAttachment(index)} className="ml-1">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
  );
}
