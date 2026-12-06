import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '@afriglobal/ui/components/ui/Avatar';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { ScrollArea } from '@afriglobal/ui/components/ui/ScrollArea';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { cn, formatRelativeTime } from '@afriglobal/ui/lib/utils';
import { Search, MessageSquare, Plus, DollarSign, Package, TrendingUp } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/hooks/useAuthStore';
import { KPICard } from '@/components/widgets';

interface Conversation {
  id: string;
  dealId?: string;
  opportunityId?: string;
  participants: { userId: string; name: string; avatar?: string; company: string; role: string; verificationLevel?: number }[];
  lastMessage?: { content: string; senderId: string; createdAt: string };
  unreadCount: number;
  updatedAt: string;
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

export function Conversations() {
  const { profile } = useAuthStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  useEffect(() => {
    if (selectedConversation) {
      navigate(`/conversations/${selectedConversation}`);
    }
  }, [selectedConversation, navigate]);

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

  // Get deals for conversations to show deal info
  const { data: deals = [] } = useQuery({
    queryKey: ['user-deals', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('deals')
        .select(`
          *,
          buyer:companies!deals_buyer_id_fkey(name, country_code),
          seller:companies!deals_seller_id_fkey(name, country_code)
        `)
        .or(`buyer_id.eq.${profile?.id},seller_id.eq.${profile?.id}`)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return data as Deal[];
    },
    enabled: !!profile?.id,
  });

  const filtered = conversations.filter(c =>
    c.participants.some(p => p.name?.toLowerCase().includes(searchQuery.toLowerCase())) ||
    c.lastMessage?.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Stats
  const activeChats = conversations.filter(c => c.unreadCount > 0).length;
  const totalDeals = deals.length;
  const pendingPayments = deals.filter(d => d.status === 'payment_pending').length;
  const activeDeals = deals.filter(d => ['negotiating', 'agreed', 'contract_signed'].includes(d.status)).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Conversas</h1>
          <p className="text-body text-muted-foreground">Gerencie suas conversas e negociações</p>
        </div>
        <Button asChild>
          <Plus className="h-5 w-5 mr-2" />Nova Conversa
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Conversas Ativas"
          value={conversations.length}
          change={activeChats > 0 ? `${activeChats} não lidas` : 'Todas lidas'}
          changeType={activeChats > 0 ? 'warning' : 'positive'}
          icon={<MessageSquare className="h-5 w-5" />}
          color="primary"
        />
        <KPICard
          label="Negócios em Curso"
          value={activeDeals}
          change={`${pendingPayments} aguardando pagamento`}
          changeType={pendingPayments > 0 ? 'warning' : 'positive'}
          icon={<Package className="h-5 w-5" />}
          color="success"
        />
        <KPICard
          label="Total de Deals"
          value={totalDeals}
          change="Pipeline ativo"
          changeType="positive"
          icon={<TrendingUp className="h-5 w-5" />}
          color="info"
        />
        <KPICard
          label="Pagamentos Pendentes"
          value={pendingPayments}
          change={pendingPayments > 0 ? 'Ação necessária' : 'Em dia'}
          changeType={pendingPayments > 0 ? 'negative' : 'positive'}
          icon={<DollarSign className="h-5 w-5" />}
          color={pendingPayments > 0 ? 'destructive' : 'success'}
        />
      </div>

      <div className="flex h-[calc(100vh-350px)] min-h-[500px]">
        {/* Sidebar */}
        <div className="w-full lg:w-96 border-r bg-card flex flex-col">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-heading-sm font-semibold">Conversas ({filtered.length})</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setViewMode('list')} className={viewMode === 'list' ? 'bg-primary text-primary-foreground' : ''}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="18" x2="20" y2="18"></line></svg>
              </Button>
              <Button variant="outline" size="icon" onClick={() => setViewMode('grid')} className={viewMode === 'grid' ? 'bg-primary text-primary-foreground' : ''}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect></svg>
              </Button>
            </div>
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
                <Button asChild className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />Criar Oportunidade
                </Button>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 gap-2 p-2' : 'space-y-1 p-2'}>
                {filtered.map((conv) => {
                  const deal = deals.find(d => d.id === conv.dealId);
                  const otherParticipant = conv.participants.find(p => p.userId !== profile?.id);
                  const unreadCount = conv.unreadCount || 0;
                  
                  return (
                    <button
                      key={conv.id}
                      onClick={() => setSelectedConversation(conv.id)}
                      className={cn(
                        'w-full rounded-lg text-left transition-colors',
                        selectedConversation === conv.id ? 'bg-primary/10 border border-primary' : 'hover:bg-accent',
                        viewMode === 'grid' ? 'p-4 flex flex-col items-center text-center gap-3' : 'flex items-center gap-3 p-3'
                      )}
                    >
                      <div className={cn('relative', viewMode === 'grid' ? 'w-16 h-16' : 'w-10 h-10')}>
                        <Avatar className={cn('w-full h-full', viewMode === 'grid' ? 'w-16 h-16' : 'w-10 h-10')}>
                          <AvatarImage src={otherParticipant?.avatar} />
                          <AvatarFallback name={otherParticipant?.name || 'U'} />
                        </Avatar>
                        {unreadCount > 0 && (
                          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-destructive text-[10px] font-medium text-destructive-foreground flex items-center justify-center">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                        {otherParticipant?.verificationLevel && (
                          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                            <Badge variant={`verification${otherParticipant?.verificationLevel}` as any} className="text-xs">
                              N{otherParticipant?.verificationLevel}
                            </Badge>
                          </div>
                        )}
                      </div>
                      <div className={cn('flex-1 min-w-0', viewMode === 'grid' && 'w-full text-center')}>
                        <div className="flex items-center justify-between">
                          <p className={cn('font-medium truncate', viewMode === 'grid' && 'text-lg')}>
                            {otherParticipant?.name || 'Utilizador'}
                          </p>
                          <span className="text-body-xs text-muted-foreground">{formatRelativeTime(conv.updatedAt)}</span>
                        </div>
                        <p className={cn('text-body-sm text-muted-foreground truncate mt-1', viewMode === 'grid' && 'text-base')}>
                          {conv.lastMessage?.content || 'Sem mensagens'}
                        </p>
                        {deal && (
                          <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
                            <Badge variant={getStatusVariant(deal.status)} className="text-xs">
                              {getStatusLabel(deal.status)}
                            </Badge>
                            <span className="text-body-xs font-semibold text-foreground">{deal.currency} {deal.value.toLocaleString()}</span>
                          </div>
                        )}
                        {!deal && otherParticipant?.company && (
                          <p className="text-body-xs text-muted-foreground mt-1">{otherParticipant.company}</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedConversation ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center p-8">
                <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-heading-sm font-semibold mb-2">Abrindo conversa...</h3>
                <p className="text-body text-muted-foreground mb-6">Redirecionando para o chat</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-muted/30">
              <div className="text-center p-8">
                <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-heading-sm font-semibold mb-2">Selecione uma conversa</h3>
                <p className="text-body text-muted-foreground mb-6">Ou inicie uma nova a partir de uma oportunidade</p>
                <Button asChild>
                  <Plus className="h-4 w-4 mr-2" />Criar Oportunidade
                </Button>
              </div>
            </div>
          )}
        </div>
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