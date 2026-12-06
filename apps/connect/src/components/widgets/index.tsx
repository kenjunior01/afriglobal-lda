// AfriGlobal Connect - Widget Library
// Reusable, well-designed widget components for dashboards

import { ReactNode, forwardRef } from 'react';
import { cn } from '@afriglobal/ui/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { formatCurrency } from '@afriglobal/ui/lib/utils';

// ========== KPI Card ==========
export interface KPICardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral' | 'warning';
  icon: ReactNode;
  color?: 'success' | 'destructive' | 'primary' | 'warning' | 'info';
  trend?: number; // for mini sparkline
  subtitle?: string;
  action?: ReactNode;
  className?: string;
}

export const KPICard = forwardRef<HTMLDivElement, KPICardProps>(
  ({ label, value, change, changeType = 'neutral', icon, color = 'primary', trend, subtitle, action, className, ...props }, ref) => {
    const colorMap = {
      success: 'bg-success/10 text-success border-success/20',
      destructive: 'bg-destructive/10 text-destructive border-destructive/20',
      primary: 'bg-primary/10 text-primary border-primary/20',
      warning: 'bg-warning/10 text-warning border-warning/20',
      info: 'bg-info/10 text-info border-info/20',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'relative p-6 rounded-2xl border transition-all hover:shadow-lg',
          colorMap[color],
          className
        )}
        {...props}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-body-sm font-medium text-muted-foreground truncate">{label}</p>
            <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
            {subtitle && <p className="text-body-xs text-muted-foreground mt-1 truncate">{subtitle}</p>}
            {change && (
              <p className={cn(
                'text-body-xs mt-2 flex items-center gap-1',
                changeType === 'positive' && 'text-success',
                changeType === 'negative' && 'text-destructive',
                changeType === 'neutral' && 'text-muted-foreground',
                changeType === 'warning' && 'text-warning'
              )}>
                {changeType === 'positive' && <span className="inline-flex items-center"><svg className="h-3 w-3 mr-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><path d="M17 6h9v9"></path></svg></span>}
                {changeType === 'negative' && <span className="inline-flex items-center"><svg className="h-3 w-3 mr-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 6 10.5 15.5 15.5 10.5 23 6"></polyline><path d="M7 18h9v-9"></path></svg></span>}
                {changeType === 'neutral' && <span>—</span>}
                {changeType === 'warning' && <span className="inline-flex items-center"><svg className="h-3 w-3 mr-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></span>}
                {change}
              </p>
            )}
          </div>
          <div className="flex items-center">
            <div className={cn('p-3 rounded-xl', colorMap[color])}>
              {icon}
            </div>
            {action && <div className="ml-3">{action}</div>}
          </div>
        </div>
        {trend !== undefined && (
          <div className="absolute bottom-4 right-4 text-body-xs" style={{ color: trend >= 0 ? 'var(--success)' : 'var(--destructive)' }}>
            <svg className="inline h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {trend >= 0 ? (
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
              ) : (
                <polyline points="1 6 10.5 15.5 15.5 10.5 23 6"></polyline>
              )}
            </svg>
            {Math.abs(trend)}%
          </div>
        )}
      </div>
    )
  }
);

KPICard.displayName = 'KPICard';

// ========== Chart Card ==========
export interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
  height?: string;
}

export function ChartCard({ title, subtitle, children, action, className, height = 'h-64' }: ChartCardProps) {
  return (
    <div className={cn('bg-card border rounded-2xl', className)}>
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-heading-sm font-semibold">{title}</h3>
            {subtitle && <p className="text-body-sm text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      </div>
      <div className={cn('p-6', height)}>
        {children}
      </div>
    </div>
  );
}

// ========== Map Widget ==========
export interface MapWidgetProps {
  title: string;
  subtitle?: string;
  regions?: Array<{
    code: string;
    name: string;
    value: number;
    color?: string;
    center: { lat: number; lng: number };
  }>;
  onRegionClick?: (region: any) => void;
  className?: string;
  height?: string;
}

export function MapWidget({ title, subtitle, regions = [], onRegionClick, className, height = 'h-[400px]' }: MapWidgetProps) {
  // const maxValue = Math.max(...regions.map(r => r.value), 1);
  
  return (
    <ChartCard title={title} subtitle={subtitle} height={height} className={className}>
      <div className={height} style={{ position: 'relative' }}>
        {/* SVG Map of Africa */}
        <svg viewBox="0 0 800 600" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="regionGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.1" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          
          {/* Background */}
          <rect x="0" y="0" width="800" height="600" fill="var(--muted)" opacity="0.1" />
          
          {regions.map((region) => {
            const intensity = Math.min(region.value / 100000, 1);
            const size = 15 + intensity * 35;
            const opacity = 0.3 + intensity * 0.7;
            
            return (
              <g key={region.code} onClick={() => onRegionClick?.(region)} style={{ cursor: onRegionClick ? 'pointer' : 'default' }}>
                <circle
                  cx={region.center.lng * 8 + 200}
                  cy={-region.center.lat * 8 + 350}
                  r={size}
                  fill={region.color || 'var(--primary)'}
                  opacity={opacity}
                  stroke="white"
                  strokeWidth="1.5"
                  filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
                />
                <text
                  x={region.center.lng * 8 + 200}
                  y={-region.center.lat * 8 + 350 + size + 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--foreground)"
                  fontWeight="bold"
                >
                  {region.code}
                </text>
              </g>
            );
          })}
        </svg>
        
        {/* Legend */}
        <div className="absolute bottom-4 left-4 right-4 p-4 bg-card/90 backdrop-blur rounded-xl border">
          <div className="flex flex-wrap items-center justify-center gap-4 text-body-xs">
            <span className="text-muted-foreground">Volume:</span>
            {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
              <span key={i} className="flex items-center gap-1">
                <span
                  className="rounded-full"
                  style={{
                    width: 8 + t * 24,
                    height: 8 + t * 24,
                    backgroundColor: 'var(--primary)',
                    opacity: 0.2 + t * 0.6,
                    display: 'inline-block',
                    borderRadius: '50%',
                  }}
                />
                {i < 4 && <span className="text-muted-foreground">—</span>}
              </span>
            ))}
          </div>
        </div>
      </div>
    </ChartCard>
  );
}

// ========== Corridor Map Widget ==========
export interface CorridorWidgetProps {
  corridors: Array<{
    from: string;
    to: string;
    fromCoords: [number, number];
    toCoords: [number, number];
    volume: number;
    time: string;
    cost: number;
    reliability: number;
    modes: string;
    status: 'operational' | 'partial' | 'maintenance';
  }>;
  className?: string;
  height?: string;
}

export function CorridorWidget({ corridors, className, height = 'h-[400px]' }: CorridorWidgetProps) {
  return (
    <ChartCard title="Corredores Logísticos Ativos" subtitle="Principais rotas comerciais intra-africanas" height={height} className={className}>
      <div className={height} style={{ position: 'relative' }}>
        <svg viewBox="0 0 800 600" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          {/* Background */}
          <rect x="0" y="0" width="800" height="600" fill="var(--muted)" opacity="0.05" />
          
          {corridors.map((corridor, i) => {
            const x1 = corridor.fromCoords[1] * 8 + 200;
            const y1 = -corridor.fromCoords[0] * 8 + 350;
            const x2 = corridor.toCoords[1] * 8 + 200;
            const y2 = -corridor.toCoords[0] * 8 + 350;
            
            const volumeRatio = Math.min(corridor.volume / 100000, 1);
            const width = 2 + volumeRatio * 6;
            const color = corridor.status === 'operational' ? 'var(--success)' : 
                          corridor.status === 'partial' ? 'var(--warning)' : 'var(--destructive)';
            
            return (
              <g key={i}>
                <line
                  x1={x1} y1={y1}
                  x2={x2} y2={y2}
                  stroke={color}
                  strokeWidth={Math.max(1, width)}
                  strokeDasharray={corridor.status === 'maintenance' ? '8,4' : 'none'}
                  strokeLinecap="round"
                  opacity={0.8}
                  filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
                />
                {/* Arrow marker */}
                <polygon
                  points={`${x2},${y2} ${x2 - 10 * Math.cos(Math.atan2(y2 - y1, x2 - x1)) + 5 * Math.sin(Math.atan2(y2 - y1, x2 - x1))},${y2 - 10 * Math.sin(Math.atan2(y2 - y1, x2 - x1)) - 5 * Math.cos(Math.atan2(y2 - y1, x2 - x1))} ${x2 - 10 * Math.cos(Math.atan2(y2 - y1, x2 - x1)) - 5 * Math.sin(Math.atan2(y2 - y1, x2 - x1))},${y2 - 10 * Math.sin(Math.atan2(y2 - y1, x2 - x1)) + 5 * Math.cos(Math.atan2(y2 - y1, x2 - x1))}`}
                  fill={color}
                />
                {/* Label */}
                <text
                  x={(x1 + x2) / 2}
                  y={(y1 + y2) / 2 - 10}
                  textAnchor="middle"
                  fontSize="9"
                  fill="var(--muted-foreground)"
                  fontWeight="medium"
                >
                  {Math.round(corridor.volume / 1000)}k ton
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </ChartCard>
  );
}

// ========== Activity Feed Widget ==========
export interface ActivityItem {
  id: string;
  type: 'message' | 'payment' | 'match' | 'verification' | 'alert' | 'deal' | 'payment_received';
  title: string;
  description: string;
  time: string;
  amount?: number;
  currency?: string;
  metadata?: Record<string, any>;
  action?: { label: string; onClick: () => void };
}

export interface ActivityFeedProps {
  activities: ActivityItem[];
  title?: string;
  subtitle?: string;
  maxItems?: number;
  className?: string;
  emptyMessage?: string;
}

function getActivityIcon(type: ActivityItem['type']) {
  switch (type) {
    case 'message': return (
      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
        <svg className="h-5 w-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      </div>
    );
    case 'payment': return (
      <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
        <svg className="h-5 w-5 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
      </div>
    );
    case 'payment_received': return (
      <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
        <svg className="h-5 w-5 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path><path d="M18 12a2 2 0 0 0 0 4 2 2 0 0 0 0-4"></path></svg>
      </div>
    );
    case 'match': return (
      <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
        <svg className="h-5 w-5 text-warning" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
      </div>
    );
    case 'verification': return (
      <div className="w-10 h-10 rounded-full bg-info/10 flex items-center justify-center">
        <svg className="h-5 w-5 text-info" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
      </div>
    );
    case 'alert': return (
      <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
        <svg className="h-5 w-5 text-destructive" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
      </div>
    );
    case 'deal': return (
      <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
        <svg className="h-5 w-5 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
      </div>
    );
    default: return (
      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
        <svg className="h-5 w-5 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle></svg>
      </div>
    );
  }
}

export function ActivityFeed({ activities, title = 'Atividade Recente', subtitle, maxItems = 10, className, emptyMessage = 'Nenhuma atividade recente' }: ActivityFeedProps) {
  const displayedActivities = activities.slice(0, maxItems);

  if (displayedActivities.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{title}</CardTitle>
              {subtitle && <p className="text-body-sm text-muted-foreground mt-0.5">{subtitle}</p>}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <svg className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2h0"></path>
              <path d="M18 14H8a2 2 0 0 1 0-4h10"></path>
              <path d="M14 10H8a2 2 0 0 1 0-4h6"></path>
            </svg>
            <h3 className="text-heading-sm font-semibold mb-2">Nenhuma atividade</h3>
            <p className="text-body text-muted-foreground">{emptyMessage}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{title}</CardTitle>
            {subtitle && <p className="text-body-sm text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="space-y-3">
          {displayedActivities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-4 p-4 border rounded-xl hover:bg-accent/50 transition-colors group">
              <div className="flex-shrink-0">{getActivityIcon(activity.type)}</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground">{activity.title}</p>
                <p className="text-body-sm text-muted-foreground mt-0.5">{activity.description}</p>
                {activity.amount && (
                  <p className={cn('text-body-sm font-semibold mt-1', activity.type === 'payment_received' ? 'text-success' : 'text-foreground')}>
                    {activity.currency || '$'}{activity.amount.toLocaleString()}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-body-xs text-muted-foreground">{activity.time}</span>
                  {activity.action && (
                    <Button variant="ghost" size="sm" onClick={activity.action.onClick} className="group">
                      {activity.action.label}
                      <svg className="h-3 w-3 ml-1 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14"></path><path d="M12 5l7 7-7 7"></path></svg>
                    </Button>
                  )}
                </div>
              </div>
              {activity.amount && activity.type === 'payment_received' && (
                <div className="flex-shrink-0 text-right">
                  <span className="text-success font-semibold">{activity.currency || '$'}{activity.amount.toLocaleString()}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ========== Regional Stats Widget ==========
export interface RegionalStat {
  code: string;
  name: string;
  value: number;
  change?: number;
  unit?: string;
  color?: string;
}

export interface RegionalStatsWidgetProps {
  title: string;
  subtitle?: string;
  stats: RegionalStat[];
  className?: string;
}

export function RegionalStatsWidget({ title, subtitle, stats, className }: RegionalStatsWidgetProps) {
  const maxValue = Math.max(...stats.map(s => s.value), 1);
  
  return (
    <ChartCard title={title} subtitle={subtitle} className={className}>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.code} className="hover:border-primary/50 transition-colors group">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-body-sm font-medium text-muted-foreground truncate">{stat.name}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {stat.value.toLocaleString()}{stat.unit ? ` ${stat.unit}` : ''}
                  </p>
                  {stat.change !== undefined && (
                    <p className={cn(
                      'text-body-xs mt-1 flex items-center gap-1',
                      stat.change >= 0 ? 'text-success' : 'text-destructive'
                    )}>
                      {stat.change >= 0 ? (
                        <svg className="h-3 w-3 mr-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline></svg>
                      ) : (
                        <svg className="h-3 w-3 mr-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 6 10.5 15.5 15.5 10.5 23 6"></polyline></svg>
                      )}
                      {Math.abs(stat.change)}%
                    </p>
                  )}
                </div>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${stat.color || 'var(--primary)'}15`, color: stat.color || 'var(--primary)' }}>
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"></circle></svg>
                </div>
              </div>
              <div className="mt-4 h-2 rounded-full bg-muted overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500 group-hover:opacity-100"
                  style={{ 
                    width: `${(stat.value / maxValue) * 100}%`,
                    backgroundColor: stat.color || 'var(--primary)'
                  }}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ChartCard>
  );
}

// ========== Pipeline Widget ==========
export interface PipelineStage {
  id: string;
  name: string;
  count: number;
  value: number;
  conversion?: number;
  color: string;
}

export interface PipelineWidgetProps {
  title: string;
  subtitle?: string;
  stages: PipelineStage[];
  className?: string;
}

export function PipelineWidget({ title, subtitle, stages, className }: PipelineWidgetProps) {
  const totalValue = stages.reduce((sum, s) => sum + s.value, 0);
  const maxCount = Math.max(...stages.map(s => s.count), 1);
  
  return (
    <ChartCard title={title} subtitle={subtitle} className={className}>
      <div className="space-y-3">
        {stages.map((stage) => (
          <div key={stage.id} className="group">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stage.color}15`, color: stage.color }}>
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 1 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 1 21 16z"></path>
                    <polyline points="3.27 6.96 12 12.01 21 6.96"></polyline>
                    <polyline points="12 22.08 12 22.08 12 12.01"></polyline>
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{stage.name}</p>
                  <p className="text-body-sm text-muted-foreground">{stage.count} oportunidades</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground">{formatCurrency(stage.value)}</p>
                {stage.conversion !== undefined && (
                  <p className="text-body-xs text-muted-foreground">{stage.conversion}% conversão</p>
                )}
              </div>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden mt-2">
              <div 
                className="h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${(stage.count / maxCount) * 100}%`,
                  backgroundColor: stage.color
                }}
              />
            </div>
          </div>
        ))}
        <div className="pt-4 border-t flex items-center justify-between">
          <span className="text-body-sm text-muted-foreground">Total</span>
          <div className="flex items-center gap-4 text-right">
            <span className="text-2xl font-bold text-foreground">{formatCurrency(totalValue)}</span>
          </div>
        </div>
      </div>
    </ChartCard>
  );
}

// ========== Export ==========
export const Widgets = {
  KPICard,
  ChartCard,
  MapWidget,
  CorridorWidget,
  ActivityFeed,
  RegionalStatsWidget,
  PipelineWidget,
};