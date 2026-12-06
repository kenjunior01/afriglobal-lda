import { oauthReturnPath } from './oauth-return-path';

export function requestAccountPath(userId: string | undefined, next: string): string | null {
  return userId ? null : `/auth?next=${encodeURIComponent(oauthReturnPath(next))}`;
}

export function validContactCode(code: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(code.trim());
}