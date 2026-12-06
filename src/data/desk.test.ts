import { describe, it, expect } from 'vitest';
import { requiredDocuments, routeForCity, trackingCodeRe } from './desk';

describe('desk rules', () => {
  it('dangerous cargo requires FDS/MSDS and UN number', () => {
    const d = requiredDocuments('carga_perigosa');
    expect(d).toContain('Ficha de segurança FDS/MSDS');
    expect(d).toContain('Número ONU da mercadoria');
  });
  it('general cargo does not require FDS', () => {
    expect(requiredDocuments('carga_geral')).not.toContain('Ficha de segurança FDS/MSDS');
  });
  it('Nampula maps to the Nampula route', () => {
    expect(routeForCity('Nampula')).toBe('nampula_nacala_lichinga_pemba');
  });
  it('unknown city has no route', () => {
    expect(routeForCity('Lisboa')).toBeNull();
  });
  it('tracking code format', () => {
    expect(trackingCodeRe.test('AG-1A2B3C')).toBe(true);
    expect(trackingCodeRe.test('AG-123')).toBe(false);
  });
});
