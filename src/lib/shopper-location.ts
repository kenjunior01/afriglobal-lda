export type LocationRequest = { lat: number; lng: number; accuracy: number };

// Only city-level coordinates leave the device; never watch the shopper's movements.
export function coarseLocationRequest(coords: LocationRequest): LocationRequest | null {
  const { lat, lng, accuracy } = coords;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(accuracy)
    || Math.abs(lat) > 90 || Math.abs(lng) > 180 || accuracy < 0 || accuracy > 50000) return null;
  return { lat: Math.round(lat * 100) / 100, lng: Math.round(lng * 100) / 100, accuracy: Math.max(1000, Math.round(accuracy)) };
}

export function locationPermissionError(code: number) {
  return code === 1 ? 'Localização não partilhada. Pode permitir o acesso nas definições do navegador; a confirmação anterior não muda.'
    : code === 3 ? 'A localização demorou demasiado. Tente novamente num local seguro.'
    : 'Não foi possível obter a localização. Verifique o sinal e tente novamente.';
}