import { lazy, Suspense, useState } from 'react';
import { Activity, ArrowUpRight, CheckCheck, Package, Clock, Download, MessageSquare, Sparkles, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useLang } from '@/contexts/LanguageContext';
import { activityDistribution, type ActivityRecord, type ActivityGroup } from '@/lib/dashboard-activity';
import DashboardThemeToggle from './DashboardThemeToggle';
import DashboardCounter from './DashboardCounter';
import DashboardStatusFlow from './DashboardStatusFlow';
import DashboardReveal from './DashboardReveal';

const DashboardCharts = lazy(() => import('./DashboardCharts'));
type Metric = { label: string; value: number; icon?: LucideIcon };

export default function DashboardOverview({ title, subtitle, records, groups, extraMetrics = [], loading = false }: {
  title: string; subtitle: string; records: ActivityRecord[]; groups: ActivityGroup[]; extraMetrics?: Metric[]; loading?: boolean;
}) {
  const [days, setDays] = useState(30);
  const { lang } = useLang();
  const english = lang === 'en';
  const distribution = activityDistribution(records, groups);
  const exportSummary = () => {
    const csv = ['Status,Count', ...distribution.map(item => `${item.key},${item.count}`)].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'afriglobal-summary.csv'; link.click(); URL.revokeObjectURL(url);
  };
  const value = (key: string) => distribution.find(d => d.key === key)?.count || 0;
  const metrics: Metric[] = [
    { label: english ? 'Total requests' : 'Total de pedidos', value: records.length, icon: Package },
    { label: english ? 'In progress' : 'Em curso', value: value('active'), icon: ArrowUpRight },
    { label: english ? 'Delivered' : 'Entregues', value: value('done'), icon: CheckCheck },
    ...extraMetrics,
  ];
  if (!extraMetrics.length) metrics.push({ label: english ? 'Pending' : 'Pendentes', value: value('pending'), icon: Clock });
  return <section className="dashboard-overview space-y-6" aria-label={title} aria-busy={loading}>
    <div className="dashboard-heading flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
      <div className="min-w-0 flex-1"><p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase text-primary"><Activity className="h-4 w-4" /> AfriGlobal / {english ? 'Overview' : 'Visão geral'}</p><h2 className="break-words font-display text-2xl font-bold sm:text-3xl">{title}</h2><p className="mt-2 break-words text-sm text-muted-foreground">{subtitle}</p></div>
      <div className="flex flex-wrap items-center gap-2"><DashboardThemeToggle /><Button asChild size="icon" variant="outline" title={english ? 'Messages' : 'Mensagens'} aria-label={english ? 'Messages' : 'Mensagens'}><Link to="/mensagens"><MessageSquare className="h-4 w-4" /></Link></Button><Button asChild size="icon" variant="outline" title={english ? 'AfriGlobal AI' : 'IA AfriGlobal'} aria-label={english ? 'AfriGlobal AI' : 'IA AfriGlobal'}><Link to="/ia"><Sparkles className="h-4 w-4" /></Link></Button><Button size="icon" variant="outline" disabled={loading} onClick={exportSummary} title={english ? 'Export status summary' : 'Exportar resumo de estados'} aria-label={english ? 'Export status summary' : 'Exportar resumo de estados'}><Download className="h-4 w-4" /></Button></div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted-foreground">{english ? 'Current portfolio · all loaded requests' : 'Carteira atual · todos os pedidos carregados'}</p>
      <div className="flex shrink-0 gap-1 rounded-md border border-border bg-card p-1" role="group" aria-label={english ? 'Chart period' : 'Período do gráfico'}>
        {[7, 30, 90].map(period => <Button key={period} size="sm" variant={days === period ? 'default' : 'ghost'} onClick={() => setDays(period)} aria-pressed={days === period}>{period}{english ? 'd' : ' dias'}</Button>)}
      </div>
    </div>
    <DashboardReveal className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {metrics.map(({ label, value, icon: Icon = Package }, index) => <Card key={label} className="dashboard-metric rounded-lg shadow-none"><CardContent className="relative p-4 sm:p-5"><div className="mb-4 flex items-center justify-between gap-2"><p className="text-xs font-medium text-muted-foreground">{label}</p><span className="dashboard-metric-icon"><Icon className="h-4 w-4 shrink-0" /></span></div>{loading ? <Skeleton className="h-9 w-16" /> : <p className="font-display text-3xl sm:text-4xl font-bold tabular-nums"><DashboardCounter value={value} locale={english ? 'en-GB' : 'pt-MZ'} /></p>}<div className="mt-4 flex items-end gap-1" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map(bar => <span key={bar} className={`dashboard-metric-bar dashboard-metric-bar--${(bar + index) % 4}`} />)}</div></CardContent></Card>)}
    </DashboardReveal>
    {loading ? <Skeleton className="h-64 w-full rounded-lg" /> : <Suspense fallback={<Skeleton className="h-64 w-full rounded-lg" />}><DashboardCharts records={records} groups={groups} days={days} english={english} /></Suspense>}
    {!loading && <DashboardReveal><DashboardStatusFlow records={records} groups={groups} english={english} /></DashboardReveal>}
  </section>;
}