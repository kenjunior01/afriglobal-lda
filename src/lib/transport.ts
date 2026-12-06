export const currencies = ['MZN', 'USD', 'CNY', 'EUR', 'ZAR', 'BRL', 'TRY'] as const;
export const routeCities = [
  { name: 'Maputo', coordinates: [32.5732, -25.9692] },
  { name: 'Xai-Xai', coordinates: [33.6442, -25.0519] },
  { name: 'Inhambane', coordinates: [35.3833, -23.865] },
  { name: 'Beira', coordinates: [34.8389, -19.8436] },
  { name: 'Chimoio', coordinates: [33.4833, -19.1164] },
  { name: 'Tete', coordinates: [33.5867, -16.1564] },
  { name: 'Quelimane', coordinates: [36.8883, -17.8786] },
  { name: 'Nampula', coordinates: [39.2666, -15.1165] },
  { name: 'Nacala', coordinates: [40.6854, -14.5428] },
  { name: 'Pemba', coordinates: [40.5178, -12.9739] },
  { name: 'Lichinga', coordinates: [35.2406, -13.3128] },
] as const;

export function convertAmount(amount: number, rate: number) {
  if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(rate) || rate <= 0) throw new Error('Invalid amount or rate');
  return amount * rate;
}

export function vesselSearchUrl(identifier: string) {
  const value = identifier.trim();
  if (!/^(\d{7}|\d{9})$/.test(value)) throw new Error('Use IMO (7 digits) or MMSI (9 digits)');
  return `https://www.vesselfinder.com/vessels?${value.length === 7 ? 'imo' : 'mmsi'}=${encodeURIComponent(value)}`;
}

export function formatTransportTime(value: string | null | undefined, locale = 'pt-MZ') {
  if (!value || !Number.isFinite(Date.parse(value))) return locale.startsWith('pt') ? 'Não fornecida' : 'Not provided';
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Maputo' }).format(new Date(value));
}