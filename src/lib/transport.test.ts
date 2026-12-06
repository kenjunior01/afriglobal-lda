import { describe, expect, it } from 'vitest';
import { currencies, convertAmount, vesselSearchUrl, formatTransportTime } from './transport';

describe('Transport consultations', () => {
  it('includes meticais and currencies of all six priority countries', () => {
    expect(currencies).toEqual(['MZN', 'USD', 'CNY', 'EUR', 'ZAR', 'BRL', 'TRY']);
  });
  it('converts using the supplied rate without adding fees', () => {
    expect(convertAmount(100, 63.626)).toBeCloseTo(6362.6, 6);
    expect(() => convertAmount(-1, 63.626)).toThrow();
  });
  it('uses IMO for seven-digit vessel identifiers', () => {
    expect(vesselSearchUrl('9175717')).toBe('https://www.vesselfinder.com/vessels?imo=9175717');
  });
  it('uses MMSI for nine-digit vessel identifiers', () => {
    expect(vesselSearchUrl('538003422')).toBe('https://www.vesselfinder.com/vessels?mmsi=538003422');
    expect(() => vesselSearchUrl('abc')).toThrow();
  });
  it('never substitutes the current time for absent provider updates', () => {
    expect(formatTransportTime(null, 'en')).toBe('Not provided');
  });
});