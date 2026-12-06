import { describe, expect, it } from 'vitest';
import { formatLocationTime, locationFreshness } from './location-confirmation';
import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import LocationConfirmation from '@/components/LocationConfirmation';

describe('confirmed location freshness', () => {
  const now = Date.parse('2026-11-07T08:00:00Z');
  it('marks confirmations at least 24 hours old as outdated', () => {
    expect(locationFreshness('2026-11-06T08:00:00Z', now)).toBe('stale');
    expect(locationFreshness('2026-11-06T08:00:01Z', now)).toBe('recent');
  });
  it('never treats missing, invalid or future timestamps as recent', () => {
    expect(locationFreshness(null, now)).toBe('missing');
    expect(locationFreshness('invalid', now)).toBe('invalid');
    expect(locationFreshness('2026-11-07T08:00:01Z', now)).toBe('invalid');
  });
  it('retains the exact date and time in Maputo time', () => {
    const formatted = formatLocationTime('2026-11-07T23:12:34Z');
    expect(formatted).toContain('08/11/2026');
    expect(formatted).toContain('01:12:34');
  });
  it('never exposes district or province from a location record', () => {
    render(createElement(LocationConfirmation, { location: { checked_at: '2026-11-06T08:00:00Z', country_name: 'Moçambique', city: 'Maputo', district: 'PRIVATE_DISTRICT', province: 'PRIVATE_PROVINCE' } }));
    expect(screen.queryByText(/PRIVATE_/)).toBeNull();
    expect(screen.getByText(/Maputo, Moçambique/)).toBeInTheDocument();
  });
});