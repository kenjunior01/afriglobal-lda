import { describe, expect, it } from 'vitest';
import { arrivalPhase, isoToMaputoInput, maputoInputToIso } from './arrival';

describe('arrival scheduling rules', () => {
  it('interprets the confirmed wall time as Maputo UTC+2', () => {
    expect(maputoInputToIso('2026-11-16T14:30')).toBe('2026-11-16T12:30:00.000Z');
    expect(isoToMaputoInput('2026-11-16T12:30:00.000Z')).toBe('2026-11-16T14:30');
  });

  it('reminds 30 minutes before and requests feedback at the confirmed time', () => {
    const expected = '2026-11-16T12:30:00.000Z';
    expect(arrivalPhase(expected, null, false, new Date('2026-11-16T12:00:00.000Z'))).toBe('reminder_due');
    expect(arrivalPhase(expected, null, false, new Date('2026-11-16T11:59:59.000Z'))).toBe('scheduled');
    expect(arrivalPhase(expected, null, false, new Date('2026-11-16T12:30:00.000Z'))).toBe('feedback_due');
  });

  it('does not request feedback after cancellation or submitted feedback', () => {
    const now = new Date('2026-11-16T13:00:00.000Z');
    expect(arrivalPhase('2026-11-16T12:30:00.000Z', '2026-11-16T12:00:00.000Z', false, now)).toBe('cancelled');
    expect(arrivalPhase('2026-11-16T12:30:00.000Z', null, true, now)).toBe('feedback_received');
  });

  it('rejects malformed or impossible input instead of guessing', () => {
    expect(() => maputoInputToIso('16/11/2026 14:30')).toThrow('Invalid Maputo date');
    expect(() => isoToMaputoInput('not-a-date')).toThrow('Invalid arrival date');
  });
});
