import { oauthReturnPath } from './oauth-return-path';

export function profileChatAccountPath(next: string, signup: boolean): string {
  return `/auth?next=${encodeURIComponent(oauthReturnPath(next))}${signup ? '&mode=signup' : ''}`;
}