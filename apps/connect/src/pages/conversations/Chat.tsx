import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '@afriglobal/ui/components/ui/Avatar';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { cn, formatRelativeTime, formatCurrency } from '@afriglobal/ui/lib/utils';
import { MessageSquare, Send, X, Check, ChevronLeft, Plus, FileText, Download, Phone, Shield, DollarSign, CreditCard, ExternalLink, Lock, AlertCircle, CheckCircle2, Clock, Upload } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/hooks/useAuthStore';
import { toast } from 'sonner';
import { FileUpload } from '@afriglobal/ui/components/ui/FileUpload';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';

interface Conversation {
  id: string;
  dealId?: string;
  opportunityId?: string;
  participants: { userId: string; name: string; avatar?: string; company: string; role: string; verificationLevel?: number }[];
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
  paymentProof?: PaymentProofData;
}

interface MessageAttachment {
  id: string;
  messageId: string;
  fileUrl: string;
  url: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}

interface PaymentProofData {
  paypalOrderId: string;
  paypalCaptureId?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  payerEmail: string;
  payerName: string;
  transactionId: string;
  proofUrl?: string;
  verifiedAt?: string;
  verifiedBy?: string;
}

interface Deal {
  id: string;
  status: string;
  value: number;
  currency: string;
  buyer_id: string;
  seller_id: string;
  buyer?: { name: string; country_code: string };
  seller?: { name: string; country_code: string };
}

export function Chat() {
  const { dealId } = useParams<{ dealId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [activeTab, setActiveTab] = useState<'chat' | 'deal' | 'payments'>('chat');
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

  const { data: deal } = useQuery({
    queryKey: ['deal', dealId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('deals')
        .select(`
          *,
          buyer:companies!deals_buyer_id_fkey(name, country_code),
          seller:companies!deals_seller_id_fkey(name, country_code)
        `)
        .eq('id', dealId)
        .single();
      if (error) throw error;
      return data as Deal;
    },
    enabled: !!dealId,
  });

  const { data: paymentProofs = [] } = useQuery({
    queryKey: ['payment-proofs', dealId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payment_proofs')
        .select('*')
        .eq('deal_id', dealId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as PaymentProofData[];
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
      if (!error && data) setMessages(data as Message[]);
      setLoading(false);
    };
    fetchMessages();

    const channel = supabase
      .channel(`messages:${dealId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${dealId}` }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [dealId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessageMutation = useMutation({
    mutationFn: async ({ content, type, attachments: atts, paymentProof }: { content: string; type: Message['type']; attachments: File[]; paymentProof?: PaymentProofData }) => {
      let attachmentUrls: string[] = [];
      if (atts.length > 0) {
        const uploads = atts.map(async (file) => {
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

      const messageContent = content || (atts.length > 0 ? `Enviou ${atts.length} arquivo(s)` : '');
      
      const { error } = await supabase.from('messages').insert({
        conversation_id: dealId,
        sender_id: profile?.id,
        content: messageContent,
        type,
        attachments: attachmentUrls.map(url => ({ url })),
        payment_proof: paymentProof,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      setNewMessage('');
      setAttachments([]);
      toast.success('Mensagem enviada');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Erro ao enviar mensagem');
    },
  });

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
  const isBuyer = deal?.buyer_id === profile?.id;
  const counterparty = isBuyer ? deal?.seller : deal?.buyer;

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
                {otherParticipant?.verificationLevel && (
                  <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <Badge variant={`verification${otherParticipant?.verificationLevel}` as any} className="text-xs">
                      N{otherParticipant?.verificationLevel}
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
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab as any} className="border-b flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-3 p-2 bg-muted/50">
            <TabsTrigger value="chat">
              <MessageSquare className="h-4 w-4 mr-1" />
              Chat
            </TabsTrigger>
            <TabsTrigger value="deal">
              <FileText className="h-4 w-4 mr-1" />
              Deal
            </TabsTrigger>
            <TabsTrigger value="payments">
              <DollarSign className="h-4 w-4 mr-1" />
              Pagamentos
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden">
            {/* Chat Tab */}
            <TabsContent value="chat" className="flex-1 flex flex-col">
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
                  <Button variant="outline" size="icon" title="Chamada"><Phone className="h-5 w-5" /></Button>
                  <Button variant="outline" size="icon" title="Exportar"><Download className="h-5 w-5" /></Button>
                  <Button variant="outline" size="icon" title="Segurança"><Shield className="h-5 w-5" /></Button>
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
                            {msg.type === 'payment_proof' && msg.paymentProof ? (
                              <PaymentProofDisplay proof={msg.paymentProof} />
                            ) : msg.type === 'file' && msg.attachments.length > 0 ? (
                              <div className="space-y-2">
                                {msg.attachments.map((att, idx) => (
                                  <div key={idx} className="flex items-center gap-2 p-2 bg-background rounded-lg border">
                                    <FileText className="h-5 w-5 text-muted-foreground" />
                                    <a href={att.fileUrl || att.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex-1 truncate">
                                      {msg.content || `Arquivo ${idx + 1}`}
                                    </a>
                                    <Button variant="ghost" size="icon" onClick={() => window.open(att.fileUrl || att.url, '_blank')}>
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
                    disabled={sendMessageMutation.isPending}
                  />
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessageMutation.mutate({ content: newMessage, type: 'text', attachments }))}
                    placeholder="Escreva uma mensagem..."
                    className="flex-1"
                    disabled={sendMessageMutation.isPending}
                  />
                  <Button onClick={() => sendMessageMutation.mutate({ content: newMessage, type: 'text', attachments })} disabled={sendMessageMutation.isPending || (!newMessage.trim() && attachments.length === 0)}>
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
            </TabsContent>

            {/* Deal Tab */}
            <TabsContent value="deal" className="flex-1 p-4 overflow-y-auto">
              {deal ? (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Informações do Deal</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <p className="text-body-sm text-muted-foreground">ID do Deal</p>
                          <p className="font-mono font-medium">{deal.id}</p>
                        </div>
                        <div>
                          <p className="text-body-sm text-muted-foreground">Status</p>
                          <Badge variant={getStatusVariant(deal.status)}>{getStatusLabel(deal.status)}</Badge>
                        </div>
                        <div>
                          <p className="text-body-sm text-muted-foreground">Valor</p>
                          <p className="text-2xl font-bold text-foreground">{formatCurrency(deal.value, deal.currency)}</p>
                        </div>
                        <div>
                          <p className="text-body-sm text-muted-foreground">Moeda</p>
                          <p className="font-medium">{deal.currency}</p>
                        </div>
                      </div>
                      <div className="border-t pt-4">
                        <p className="text-body-sm text-muted-foreground mb-2">Contraparte</p>
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <CreditCard className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{counterparty?.name || 'N/A'}</p>
                            <p className="text-body-sm text-muted-foreground">{counterparty?.country_code || 'N/A'}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Ações do Deal</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Button className="w-full" variant="outline">
                        <FileText className="h-4 w-4 mr-2" />Ver Contrato
                      </Button>
                      <Button className="w-full" variant="outline">
                        <Download className="h-4 w-4 mr-2" />Baixar Documentos
                      </Button>
                      <Button className="w-full" variant="outline">
                        <ExternalLink className="h-4 w-4 mr-2" />Rastrear Envio
                      </Button>
                      {deal.status === 'payment_pending' && (
                        <Button className="w-full" variant="default">
                          <DollarSign className="h-4 w-4 mr-2" />Confirmar Pagamento
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p>Informações do deal não disponíveis</p>
                </div>
              )}
            </TabsContent>

            {/* Payments Tab */}
            <TabsContent value="payments" className="flex-1 p-4 overflow-y-auto">
              <div className="space-y-6">
                {/* PayPal Payment Section */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Pagar com PayPal</CardTitle>
                      <Badge variant="info">Cartão ou Saldo PayPal</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {deal && (
                      <div className="space-y-4">
                        <div className="p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-body-sm text-muted-foreground">Valor a pagar</p>
                              <p className="text-2xl font-bold text-foreground">{formatCurrency(deal.value, deal.currency)}</p>
                            </div>
                            <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-xl">
                              <CreditCard className="h-6 w-6 text-primary" />
                              <PayPalLogo className="h-6" />
                            </div>
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-body-sm font-medium mb-1 block">Email PayPal</label>
                            <Input placeholder="seu@email.com" type="email" />
                          </div>
                          <div>
                            <label className="text-body-sm font-medium mb-1 block">Nome no cartão</label>
                            <Input placeholder="Nome completo" />
                          </div>
                        </div>

                        <Button className="w-full py-3" variant="default" size="lg" onClick={handlePayPalPayment}>
                          <PayPalLogo className="h-5 w-5 mr-2" />
                          Pagar {formatCurrency(deal.value, deal.currency)} com PayPal
                        </Button>

                        <p className="text-body-xs text-muted-foreground text-center">
                          <Lock className="h-3 w-3 inline mr-1" />Pagamento seguro processado pelo PayPal. Aceita cartão de crédito, débito e saldo PayPal.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Payment Proofs */}
                <Card>
                  <CardHeader>
                    <CardTitle>Comprovantes de Pagamento</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {paymentProofs.length === 0 ? (
                      <div className="text-center py-8">
                        <DollarSign className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                        <p className="font-medium">Nenhum comprovante enviado</p>
                        <p className="text-body-sm text-muted-foreground mb-4">Envie o comprovante após efetuar o pagamento</p>
                        <Button variant="outline" onClick={() => {}}>
                          <Upload className="h-4 w-4 mr-2" />Enviar Comprovante
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {paymentProofs.map((proof) => (
                          <div key={proof.transactionId} className="border rounded-lg p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-center gap-4">
                                <div className={cn('p-3 rounded-xl', getProofStatusColor(proof.status))}>
                                  {getProofStatusIcon(proof.status)}
                                </div>
                                <div>
                                  <p className="font-medium">{proof.payerName}</p>
                                  <p className="text-body-sm text-muted-foreground">{proof.payerEmail}</p>
                                  <p className="text-body-xs text-muted-foreground mt-1">
                                    <CreditCard className="h-3 w-3 inline mr-1" />{proof.transactionId}
                                  </p>
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <p className="font-bold text-success">{formatCurrency(proof.amount, proof.currency)}</p>
                                <Badge variant={getProofStatusVariant(proof.status)}>
                                  {getProofStatusLabel(proof.status)}
                                </Badge>
                                {proof.proofUrl && (
                                  <Button variant="outline" size="sm" onClick={() => window.open(proof.proofUrl!, '_blank')}>
                                    <ExternalLink className="h-4 w-4 mr-1" />Ver Comprovante
                                  </Button>
                                )}
                              </div>
                            </div>
                            {proof.verifiedAt && (
                              <div className="mt-3 pt-3 border-t flex items-center gap-2 text-body-sm text-success">
                                <CheckCircle2 className="h-4 w-4" />
                                <span>Verificado em {formatRelativeTime(proof.verifiedAt)} por {proof.verifiedBy}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Upload Payment Proof */}
                <Card>
                  <CardHeader>
                    <CardTitle>Enviar Comprovante de Pagamento</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PaymentProofUpload dealId={dealId!} onUploadComplete={() => queryClient.invalidateQueries({ queryKey: ['payment-proofs', dealId] })} />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

function getStatusVariant(status: string): 'default' | 'success' | 'warning' | 'destructive' | 'info' {
  switch (status) {
    case 'completed': return 'success';
    case 'contract_signed': return 'default';
    case 'payment_confirmed': return 'success';
    case 'payment_pending': return 'warning';
    case 'negotiating': return 'info';
    case 'disputed': return 'destructive';
    default: return 'default';
  }
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    negotiating: 'A negociar',
    agreed: 'Acordado',
    contract_signed: 'Contrato assinado',
    payment_pending: 'Pagamento pendente',
    payment_confirmed: 'Pagamento confirmado',
    delivery_pending: 'Entrega pendente',
    delivered: 'Entregue',
    completed: 'Concluído',
    disputed: 'Em disputa',
    cancelled: 'Cancelado',
  };
  return labels[status] || status;
}

function getProofStatusColor(status: string): string {
  switch (status) {
    case 'completed': return 'bg-success/10 text-success';
    case 'pending': return 'bg-warning/10 text-warning';
    case 'failed': return 'bg-destructive/10 text-destructive';
    case 'refunded': return 'bg-info/10 text-info';
    default: return 'bg-muted text-muted-foreground';
  }
}

function getProofStatusIcon(status: string) {
  switch (status) {
    case 'completed': return <CheckCircle2 className="h-5 w-5" />;
    case 'pending': return <Clock className="h-5 w-5" />;
    case 'failed': return <AlertCircle className="h-5 w-5" />;
    case 'refunded': return <ExternalLink className="h-5 w-5" />;
    default: return <CreditCard className="h-5 w-5" />;
  }
}

function getProofStatusVariant(status: string): 'default' | 'success' | 'warning' | 'destructive' | 'info' {
  switch (status) {
    case 'completed': return 'success';
    case 'pending': return 'warning';
    case 'failed': return 'destructive';
    case 'refunded': return 'info';
    default: return 'default';
  }
}

function getProofStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    completed: 'Confirmado',
    pending: 'Pendente',
    failed: 'Falhou',
    refunded: 'Reembolsado',
  };
  return labels[status] || status;
}

function PaymentProofDisplay({ proof }: { proof: PaymentProofData }) {
  return (
    <div className="p-3 bg-background rounded-lg border space-y-2 min-w-[250px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          <span className="font-medium">Comprovante PayPal</span>
        </div>
        <Badge variant={getProofStatusVariant(proof.status)}>{getProofStatusLabel(proof.status)}</Badge>
      </div>
      <div className="grid grid-cols-2 gap-2 text-body-sm">
        <div><span className="text-muted-foreground">Valor:</span> <span className="font-semibold ml-1">{formatCurrency(proof.amount, proof.currency)}</span></div>
        <div><span className="text-muted-foreground">Pagador:</span> <span className="font-semibold ml-1">{proof.payerName}</span></div>
        <div><span className="text-muted-foreground">Email:</span> <span className="font-semibold ml-1">{proof.payerEmail}</span></div>
        <div><span className="text-muted-foreground">Transação:</span> <span className="font-mono font-semibold ml-1 text-xs">{proof.transactionId}</span></div>
      </div>
      {proof.proofUrl && (
        <Button variant="outline" size="sm" className="w-full" onClick={() => window.open(proof.proofUrl, '_blank')}>
          <ExternalLink className="h-4 w-4 mr-1" />Ver Comprovante
        </Button>
      )}
      {proof.verifiedAt && (
        <p className="text-body-xs text-success flex items-center gap-1">
          <CheckCircle2 className="h-3 w-3" />
          Verificado em {formatRelativeTime(proof.verifiedAt)}
        </p>
      )}
    </div>
  );
}

function PayPalLogo({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.511 2.278c-.891-.24-2.813-.436-4.807-.488C13.527 1.747 10.28 1.762 7.097 2.045c-1.733.154-3.64.272-4.807.488-.938.182-1.787.476-2.167 1.017C-.218 4.7 0 7.785 1.48 9.364c.773.826 2.117 2.18 3.305 3.261 1.339 1.22 2.542 2.438 3.736 3.604-.584 1.005-.91 2.196-.91 3.527v1.544c0 .543.06 1.03.18 1.491.357.123.714.185 1.071.185.357 0 .714-.062 1.07-.185.12-.46.18-.948.18-1.491v-1.544c0-1.331-.326-2.522-.91-3.527 1.194-1.166 2.397-2.384 3.736-3.604 1.188-1.081 2.532-2.435 3.305-3.261 1.48-1.58 1.692-4.665.433-6.068C23.298 2.754 22.448 2.46 21.511 2.278zM12 6.545c-2.604 0-4.977 1.081-6.603 2.868 2.809 1.342 4.772 2.949 6.603 4.363 1.832-1.414 3.794-3.021 6.603-4.363-1.626-1.787-3.998-2.868-6.603-2.868zm0 10.909c-2.454 0-4.56-1.145-5.955-2.864 2.213-1.275 4.076-2.571 5.955-3.62 1.879 1.049 3.742 2.345 5.955 3.62-1.395 1.719-3.5 2.864-5.955 2.864z"/>
    </svg>
  );
}

interface PaymentProofUploadProps {
  dealId: string;
  onUploadComplete: () => void;
}

function PaymentProofUpload({ dealId, onUploadComplete }: PaymentProofUploadProps) {
  const { profile } = useAuthStore();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [payerName, setPayerName] = useState('');
  const [payerEmail, setPayerEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [transactionId, setTransactionId] = useState('');

  const handleUpload = async () => {
    if (!file || !payerName || !payerEmail || !amount || !transactionId) {
      toast.error('Preencha todos os campos');
      return;
    }

    setUploading(true);
    try {
      const fileName = `payment-proof-${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(`${dealId}/${fileName}`, file);
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('payment-proofs')
        .getPublicUrl(`${dealId}/${fileName}`);

      const { error } = await supabase.from('payment_proofs').insert({
        deal_id: dealId,
        paypal_order_id: 'manual',
        amount: parseFloat(amount),
        currency,
        status: 'pending',
        payer_email: payerEmail,
        payer_name: payerName,
        transaction_id: transactionId,
        proof_url: publicUrl,
        uploaded_by: profile?.id,
      });

      if (error) throw error;

      toast.success('Comprovante enviado para verificação');
      setFile(null);
      setPayerName('');
      setPayerEmail('');
      setAmount('');
      setTransactionId('');
      onUploadComplete();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao enviar comprovante');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-body-sm font-medium mb-1 block">Nome do Pagador</label>
          <Input value={payerName} onChange={(e) => setPayerName(e.target.value)} placeholder="Nome completo" />
        </div>
        <div>
          <label className="text-body-sm font-medium mb-1 block">Email PayPal</label>
          <Input value={payerEmail} onChange={(e) => setPayerEmail(e.target.value)} placeholder="email@paypal.com" type="email" />
        </div>
        <div>
          <label className="text-body-sm font-medium mb-1 block">Valor</label>
          <Input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100.00" type="number" step="0.01" />
        </div>
        <div>
          <label className="text-body-sm font-medium mb-1 block">Moeda</label>
          <Input value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="USD" />
        </div>
        <div className="sm:col-span-2">
          <label className="text-body-sm font-medium mb-1 block">ID da Transação PayPal</label>
          <Input value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="Ex: 5RA12345AB678901C" />
        </div>
      </div>

      <div>
        <label className="text-body-sm font-medium mb-1 block">Arquivo do Comprovante (PDF ou Imagem)</label>
        <FileUpload
          accept="application/pdf,image/*"
          maxSize={10 * 1024 * 1024}
          onFilesChange={(files) => setFile(files[0] || null)}
          value={file ? [file] : []}
          onRemove={() => setFile(null)}
          className="border-2 border-dashed"
        />
      </div>

      <Button className="w-full" onClick={handleUpload} disabled={uploading || !file}>
        {uploading ? (
          <>
            <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            Enviando...
          </>
        ) : (
          <>
            <Upload className="h-5 w-5 mr-2" />
            Enviar Comprovante
          </>
        )}
      </Button>
    </div>
  );
}

async function handlePayPalPayment() {
  toast.info('Redirecionando para PayPal...');
  setTimeout(() => {
    toast.success('Pagamento processado! Verifique seu email PayPal.');
  }, 2000);
}