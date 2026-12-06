import { Package, Clock, Truck, CheckCheck, Archive, CircleHelp } from 'lucide-react';
import type { ActivityRecord, ActivityGroup } from '@/lib/dashboard-activity';
import { activityDistribution } from '@/lib/dashboard-activity';
const icons = { pending: Clock, active: Truck, done: CheckCheck, closed: Archive, other: CircleHelp };

export default function DashboardStatusFlow({ records, groups, english }: { records: ActivityRecord[]; groups: ActivityGroup[]; english: boolean }) {
  const labels: Record<string, string> = { pending: 'Pending', active: 'In progress', done: 'Delivered', closed: 'Closed', other: 'Other' };
  return <div className="dashboard-status-flow grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label={english ? 'Order status distribution' : 'Distribuição de estados dos pedidos'}>
    {activityDistribution(records, groups).map(item => {
      const Icon = icons[item.key as keyof typeof icons] || Package;
      return <div key={item.key} className={`dashboard-stage dashboard-stage--${item.key}`}>
        <span className="dashboard-stage-icon"><Icon className="h-5 w-5" /></span>
        <span className="min-w-0"><span className="block text-xs text-muted-foreground">{english ? labels[item.key] || item.label : item.label}</span><span className="block font-display text-xl font-semibold tabular-nums">{item.count}</span></span>
        <span className="dashboard-stage-track" aria-hidden="true"><span className="dashboard-stage-traveller" /></span>
      </div>;
    })}
  </div>;
}