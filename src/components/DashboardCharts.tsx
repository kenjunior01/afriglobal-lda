import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table2, ChartNoAxesCombined } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, PieChart, Pie, Cell } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { activityBuckets, activityDistribution, type ActivityRecord, type ActivityGroup } from '@/lib/dashboard-activity';
import DashboardReveal from './DashboardReveal';

const colors: Record<string, string> = { pending: 'var(--dashboard-pending)', active: 'var(--dashboard-active)', done: 'var(--dashboard-done)', closed: 'var(--dashboard-closed)', other: 'var(--dashboard-other)' };

export default function DashboardCharts({ records, groups, days, english }: { records: ActivityRecord[]; groups: ActivityGroup[]; days: number; english: boolean }) {
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, '');
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const locale = english ? 'en-GB' : 'pt-MZ';
  const buckets = activityBuckets(records, days).map(b => ({ ...b, label: new Date(b.date).toLocaleDateString(locale, { day: 'numeric', month: 'short' }) }));
  const translations: Record<string, string> = { pending: 'Pending', active: 'In progress', done: 'Delivered', closed: 'Closed', other: 'Other' };
  const distribution = activityDistribution(records, groups).map(d => ({ ...d, label: english ? translations[d.key] || d.label : d.label }));
  const hasActivity = buckets.some(b => b.count > 0);
  const periodTotal = buckets.reduce((sum, bucket) => sum + bucket.count, 0);
  const selected = distribution.find(d => d.key === highlighted);
  const sectors = distribution.filter(d => d.count);
  return <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
    <DashboardReveal className="dashboard-chart-section dashboard-volume min-w-0">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <div><h3 className="font-display font-semibold">{english ? 'New requests' : 'Novos pedidos'}</h3><p className="mt-1 text-xs text-muted-foreground">{english ? `Last ${days} days · creation date` : `Últimos ${days} dias · data de criação`}</p></div>
        <div className="flex items-center gap-2"><span className="text-2xl font-display font-bold tabular-nums">{periodTotal}</span><Button size="icon" variant="ghost" onClick={() => setView(view === 'chart' ? 'table' : 'chart')} aria-label={view === 'chart' ? (english ? 'Show activity table' : 'Ver tabela de atividade') : (english ? 'Show activity chart' : 'Ver gráfico de atividade')} title={view === 'chart' ? (english ? 'Activity table' : 'Tabela de atividade') : (english ? 'Activity chart' : 'Gráfico de atividade')}>{view === 'chart' ? <Table2 className="h-4 w-4" /> : <ChartNoAxesCombined className="h-4 w-4" />}</Button></div>
      </div>
      {view === 'table' ? <div className="h-56 overflow-auto"><table className="w-full text-left text-xs"><thead className="border-b border-border"><tr><th className="pb-3">{english ? 'Period' : 'Período'}</th><th className="pb-3 text-right">{english ? 'Requests' : 'Pedidos'}</th></tr></thead><tbody>{buckets.map(bucket => <tr key={bucket.date} className="border-b border-border/50"><td className="py-2">{bucket.label} — {new Date(new Date(bucket.end).getTime() - 1).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}</td><td className="py-2 text-right tabular-nums">{bucket.count}</td></tr>)}</tbody></table></div> : <ChartContainer config={{ count: { label: english ? 'Requests' : 'Pedidos', color: 'var(--dashboard-active)' } }} className="h-56 min-w-0 w-full aspect-auto">
        <AreaChart accessibilityLayer data={buckets} margin={{ top: 12, right: 10, left: -22, bottom: 0 }}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-count)" stopOpacity={0.22} /><stop offset="100%" stopColor="var(--color-count)" stopOpacity={0.01} /></linearGradient></defs>
          <CartesianGrid vertical={false} strokeDasharray="3 6" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={12} minTickGap={30} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} domain={[0, 'auto']} />
          <ChartTooltip cursor={{ stroke: 'var(--dashboard-active)', strokeDasharray: '4 4', strokeWidth: 1 }} content={<ChartTooltipContent className="dashboard-chart-tooltip" labelFormatter={(_label, payload) => {
            const bucket = payload?.[0]?.payload;
            return bucket ? `${bucket.label} — ${new Date(new Date(bucket.end).getTime() - 1).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}` : '';
          }} />} />
          <Area type="monotone" dataKey="count" stroke="var(--color-count)" strokeWidth={2.5} fill={`url(#${id})`} activeDot={{ r: 6, stroke: 'hsl(var(--card))', strokeWidth: 3, fill: 'var(--dashboard-active)' }} isAnimationActive={!reduce} animationDuration={900} />
        </AreaChart>
      </ChartContainer>}
      {!hasActivity && <p className="mt-3 text-xs text-muted-foreground">{english ? 'No new requests in this period.' : 'Sem novos pedidos neste período.'}</p>}
    </DashboardReveal>
    <DashboardReveal className="dashboard-chart-section dashboard-distribution min-w-0">
      <h3 className="font-display font-semibold">{english ? 'Current status' : 'Estado atual'}</h3>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
        <div className="relative h-48 w-48 shrink-0">
          <ChartContainer config={{ count: { label: english ? 'Requests' : 'Pedidos' } }} className="h-48 w-48 aspect-square">
            <PieChart><Pie data={records.length ? sectors : [{ key: 'empty', label: '', count: 1 }]} onMouseEnter={(_data, index) => setHighlighted(sectors[index]?.key || null)} onMouseLeave={() => setHighlighted(null)} dataKey="count" nameKey="label" innerRadius={64} outerRadius={84} strokeWidth={4} stroke="hsl(var(--card))" isAnimationActive={!reduce} animationDuration={1200}>
              {(records.length ? sectors : [{ key: 'empty' }]).map(d => <Cell className="dashboard-chart-sector" key={d.key} fill={colors[d.key] || 'hsl(var(--muted))'} opacity={highlighted && highlighted !== d.key ? 0.3 : 1} />)}
            </Pie>{records.length > 0 && <ChartTooltip content={<ChartTooltipContent className="dashboard-chart-tooltip" hideLabel />} />}</PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="font-display text-3xl font-bold tabular-nums">{selected?.count ?? records.length}</span><span className="max-w-28 text-center text-[10px] text-muted-foreground">{selected?.label || (english ? 'total' : 'no total')}</span></div>
        </div>
        <ul className="min-w-32 flex-1 space-y-3 text-xs">
          {distribution.map(d => <li key={d.key}><Button variant="ghost" className="dashboard-legend w-full justify-start gap-2 px-2 text-xs" aria-pressed={highlighted === d.key} onClick={() => setHighlighted(highlighted === d.key ? null : d.key)}><span className={`dashboard-dot dashboard-dot--${d.key}`} /><span className="flex-1 text-left text-muted-foreground">{d.label}</span><span className="text-muted-foreground tabular-nums">{records.length ? Math.round(d.count / records.length * 100) : 0}%</span><span className="w-7 text-right font-semibold tabular-nums">{d.count}</span></Button></li>)}
        </ul>
      </div>
    </DashboardReveal>
  </div>;
}