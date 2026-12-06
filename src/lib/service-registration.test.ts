import { describe, expect, it } from 'vitest';
import { hasIdentityPhotos, requiresIdentityPhotos, registrationDestination } from './service-registration';

describe('service registration', () => {
  it('requires both document and selfie for shoppers', () => {
    expect(requiresIdentityPhotos('shopper')).toBe(true);
    expect(hasIdentityPhotos({}, null)).toBe(false);
    expect(hasIdentityPhotos(null, {})).toBe(false);
    expect(hasIdentityPhotos({}, {})).toBe(true);
    expect(registrationDestination('shopper')).toBe('/compras/painel');
  });
  it('requires identity photos for sellers', () => {
    expect(requiresIdentityPhotos('seller')).toBe(true);
    expect(hasIdentityPhotos(null, null)).toBe(false);
    expect(registrationDestination('seller')).toBe('/mercado/painel');
  });
  it('does not require identity photos for ordinary customers', () => {
    expect(requiresIdentityPhotos('customer')).toBe(false);
    expect(registrationDestination('customer')).toBe('/conta');
  });
});