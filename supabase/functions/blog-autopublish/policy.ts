export function currentSlot(now = new Date()) {
  const h = now.getUTCHours();
  const d = new Date(now);
  let tag: string;
  if (h >= 15) tag = '17';
  else if (h >= 5) tag = '07';
  else { d.setUTCDate(d.getUTCDate() - 1); tag = '17'; }
  return `${d.toISOString().slice(0, 10)}-${tag}`;
}

export function validSourceIndices(indices: unknown, count: number): number[] {
  if (!Array.isArray(indices)) return [];
  return [...new Set(indices.filter((index): index is number => Number.isInteger(index) && index >= 0 && index < count))];
}