export function canUseGroq(status: number | undefined, configured: boolean) {
  return configured && status === 402;
}