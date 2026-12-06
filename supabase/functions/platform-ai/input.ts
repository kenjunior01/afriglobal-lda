export function latestUserText(input: unknown): { id: string; text: string } | null {
  if (!input || typeof input !== 'object' || !('messages' in input) || !Array.isArray(input.messages) || input.messages.length < 1 || input.messages.length > 500) return null;
  const last: unknown = input.messages.at(-1);
  if (!last || typeof last !== 'object' || !('role' in last) || last.role !== 'user' || !('id' in last) || typeof last.id !== 'string' || last.id.length > 200 || !('parts' in last) || !Array.isArray(last.parts) || last.parts.length > 20) return null;
  const lines: string[] = [];
  for (const part of last.parts) {
    if (!part || typeof part !== 'object' || !('type' in part) || part.type !== 'text' || !('text' in part) || typeof part.text !== 'string') return null;
    lines.push(part.text);
  }
  const text = lines.join('\n');
  return text.trim() && text.length <= 6000 ? { id: last.id, text } : null;
}