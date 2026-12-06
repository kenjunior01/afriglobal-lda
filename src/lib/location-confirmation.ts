export const LOCATION_STALE_AFTER_MS = 24 * 60 * 60 * 1000;
export type ConfirmedLocation = { checked_at: string; country_name?: string | null; city?: string | null; province?: string | null; district?: string | null };

export function locationFreshness(checkedAt: string | null | undefined, now = Date.now()): 'missing' | 'invalid' | 'recent' | 'stale' {
  if (!checkedAt) return 'missing';
  const timestamp = Date.parse(checkedAt);
  if (!Number.isFinite(timestamp) || timestamp > now) return 'invalid';
  return now - timestamp >= LOCATION_STALE_AFTER_MS ? 'stale' : 'recent';
}

export function formatLocationTime(checkedAt: string, english = false) {
  const timestamp = Date.parse(checkedAt);
  if (!Number.isFinite(timestamp)) return null;
  return new Intl.DateTimeFormat(english ? 'en-GB' : 'pt-MZ', {
    timeZone: 'Africa/Maputo', day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).format(timestamp);
}