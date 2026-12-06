export const MAPUTO_OFFSET = '+02:00';

export function maputoInputToIso(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error('Invalid Maputo date');
  const date = new Date(`${value}:00${MAPUTO_OFFSET}`);
  if (Number.isNaN(date.getTime())) throw new Error('Invalid Maputo date');
  return date.toISOString();
}

export function isoToMaputoInput(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error('Invalid arrival date');
  return new Date(date.getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16);
}

export function formatMaputoDate(value: string, lang: string) {
  return new Date(value).toLocaleString(lang === 'en' ? 'en-GB' : 'pt-MZ', {
    timeZone: 'Africa/Maputo', dateStyle: 'medium', timeStyle: 'short',
  });
}

export function arrivalPhase(expectedAt: string, cancelledAt: string | null, hasFeedback: boolean, now = new Date()) {
  if (cancelledAt) return 'cancelled' as const;
  if (hasFeedback) return 'feedback_received' as const;
  const expected = new Date(expectedAt).getTime();
  if (Number.isNaN(expected)) return 'unknown' as const;
  if (now.getTime() >= expected) return 'feedback_due' as const;
  if (now.getTime() >= expected - 30 * 60 * 1000) return 'reminder_due' as const;
  return 'scheduled' as const;
}
