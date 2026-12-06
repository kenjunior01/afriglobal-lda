export type ActivityRecord = { created_at: string; status: string };
export type ActivityGroup = { key: string; label: string; statuses: string[] };

/** Seven calendar buckets; never infer delivery dates from current status. */
export function activityBuckets(records: ActivityRecord[], days: number, now = new Date()) {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const start = new Date(end);
  start.setDate(start.getDate() - days);
  const step = Math.ceil(days / 7);
  const buckets: { date: string; end: string; count: number; startMs: number; endMs: number }[] = [];
  for (let offset = 0; offset < days; offset += step) {
    const left = new Date(start); left.setDate(left.getDate() + offset);
    const right = new Date(start); right.setDate(right.getDate() + Math.min(offset + step, days));
    buckets.push({ date: left.toISOString(), end: right.toISOString(), count: 0, startMs: +left, endMs: +right });
  }
  for (const record of records) {
    const time = Date.parse(record.created_at);
    const bucket = buckets.find(b => time >= b.startMs && time < b.endMs && time <= +now);
    if (bucket) bucket.count++;
  }
  return buckets;
}

export function activityDistribution(records: ActivityRecord[], groups: ActivityGroup[]) {
  const result = groups.map(group => ({ key: group.key, label: group.label, count: records.filter(r => group.statuses.includes(r.status)).length }));
  const known = new Set(groups.flatMap(group => group.statuses));
  const other = records.filter(r => !known.has(r.status)).length;
  return other ? [...result, { key: 'other', label: 'Outros', count: other }] : result;
}

export const shipmentGroups: ActivityGroup[] = [
  { key: 'pending', label: 'Pendentes', statuses: ['pending'] },
  { key: 'active', label: 'Em curso', statuses: ['collected', 'in_transit', 'arrived_hub', 'out_for_delivery'] },
  { key: 'done', label: 'Entregues', statuses: ['delivered'] },
  { key: 'closed', label: 'Devolvidos', statuses: ['returned'] },
];