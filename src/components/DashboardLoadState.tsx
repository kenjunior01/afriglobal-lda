import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function DashboardLoadState({ error, onRetry }: { error?: string; onRetry: () => void }) {
  return <div className="min-h-screen bg-background"><Header /><main className="container mx-auto max-w-6xl px-4 py-8">
    {error ? <div role="alert" className="space-y-4 border-l-2 border-destructive pl-4"><AlertCircle className="text-destructive" /><h1 className="text-xl font-display font-semibold">Painel indisponível</h1><p className="text-sm text-muted-foreground">{error}</p><Button variant="outline" onClick={onRetry}><RefreshCw className="h-4 w-4" />Tentar novamente</Button></div>
      : <div role="status" aria-label="A carregar painel" className="space-y-6"><Skeleton className="h-10 w-56 max-w-full" /><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-64 w-full" /></div>}
  </main></div>;
}