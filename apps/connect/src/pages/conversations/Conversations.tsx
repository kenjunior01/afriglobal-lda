import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '@afriglobal/ui/components/ui/Avatar';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { cn, formatRelativeTime } from '@afriglobal/ui/lib/utils';
import { Search, MessageSquare, Send, Paperclip, X, Check, Clock, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/hooks/useAuthStore';

interface Conversation {
  id: string;
  dealId?: string;
  opportunityId?: string;
  participants: { userId: string; name: string; avatar?: string; company: string; role: string }[];
  lastMessage?: { content: string; senderId: string; createdAt: string };
  unreadCount: number;
  updatedAt: string;
}

export function Conversations() {
  const { profile } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['conversations', profile?.id],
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
        .eq('participants.user_id', profile?.id)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return data as Conversation[];
    },
    enabled: !!profile?.id,
  });

  const filtered = conversations.filter(c =>
    c.participants.some(p => p.name?.toLowerCase().includes(searchQuery.toLowerCase())) ||
    c.lastMessage?.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100vh-200px)] min-h-[500px]">
      {/* Sidebar */}
      <div className="w-full lg:w-96 border-r bg-card flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-heading-sm font-semibold">Conversas</h2>
        </div>
        <div className="p-4 border-b">
          <Input
            placeholder="Buscar conversas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <ScrollArea className="flex-1">
          {isLoading ? (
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
          ) : conversations.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="font-medium">Nenhuma conversa</p>
              <p className="text-body-sm">Inicie uma conversa a partir de uma oportunidade</p>
            </div>
          ) : (
            <div className="space-y-1 p-2">
              {filtered.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv.id)}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors',
                    selectedConversation === conv.id ? 'bg-primary/10' : 'hover:bg-accent'
                  )}
                >
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={conv.participants[0]?.avatar} />
                      <AvatarFallback name={conv.participants[0]?.name || 'U'} />
                    </Avatar>
                    {conv.unreadCount > 0 && (
                      <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-destructive text-[10px] font-medium text-destructive-foreground flex items-center justify-center">
                        {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium truncate">{conv.participants[0]?.name || 'Utilizador'}</p>
                      <span className="text-body-xs text-muted-foreground">{formatRelativeTime(conv.updatedAt)}</span>
                    </div>
                    <p className="text-body-sm text-muted-foreground truncate">
                      {conv.lastMessage?.content || 'Sem mensagens'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <ChatView conversationId={selectedConversation} onClose={() => setSelectedConversation(null)} />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <div className="text-center">
              <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-heading-sm font-semibold mb-2">Selecione uma conversa</h3>
              <p className="text-body text-muted-foreground">Ou inicie uma nova a partir de uma oportunidade</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ChatView({ conversationId, onClose }: { conversationId: string; onClose: () => void }) {
  const [messages, setMessages] = useState<{ id: string; senderId: string; content: string; type: string; attachments: any[]; createdAt: string }[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const { profile } = useAuthStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });
      if (!error && data) setMessages(data);
      setLoading(false);
    };
    fetchMessages();

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` }, (payload) => {
        setMessages(prev => [...prev, payload.new as any]);
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    const content = newMessage;
    setNewMessage('');
    await supabase.from('messages').insert({
      conversation_id: conversationId,
      sender_id: profile?.id,
      content,
      type: 'text',
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-background">
      <div className="p-4 border-b flex items-center justify-between">
        <button onClick={onClose} className="lg:hidden p-2"><X className="h-5 w-5" /></button>
        <div className="flex-1">
          <p className="font-medium">Conversa #{conversationId.slice(0, 8)}</p>
          <p className="text-body-xs text-muted-foreground">Participantes: 2</p>
        </div>
      </div>
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-muted" />
                  <div className="flex-1"><div className="h-4 w-1/2 bg-muted rounded mb-2" /><div className="h-4 w-1/3 bg-muted rounded" /></div>
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p>Nenhuma mensagem ainda. Seja o primeiro a escrever.</p>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div key={msg.id} className={cn('flex gap-3', msg.senderId === profile?.id ? 'flex-row-reverse' : '')}>
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarFallback name={msg.senderId === profile?.id ? 'Você' : 'Outro'} />
                  </Avatar>
                  <div className={cn('max-w-[70%]', msg.senderId === profile?.id ? 'text-right' : '')}>
                    <div className={cn('inline-block px-4 py-2 rounded-2xl', msg.senderId === profile?.id ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none')}>
                      <p className="text-body">{msg.content}</p>
                    </div>
                    <p className={cn('text-body-xs text-muted-foreground mt-1', msg.senderId === profile?.id ? 'text-right' : '')}>
                      {formatRelativeTime(msg.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </ScrollArea>
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Button variant="outline" size="icon"><Paperclip className="h-5 w-5" /></Button>
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
            placeholder="Escreva uma mensagem..."
            className="flex-1"
          />
          <Button onClick={sendMessage} disabled={!newMessage.trim()}><Send className="h-5 w-5" /></Button>
        </div>
      </div>
    </div>
  );
}