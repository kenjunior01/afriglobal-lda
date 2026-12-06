import { expect, it } from 'vitest';
import { company, whatsappLink } from './company';

it('uses the new Mozambique WhatsApp number', () => {
  expect(company.whatsapp).toBe('258848810004');
  expect(whatsappLink('Cotação')).toBe('https://wa.me/258848810004?text=Cota%C3%A7%C3%A3o');
});