import { describe, it, expect } from 'vitest';
import { activityBuckets, activityDistribution, shipmentGroups } from './dashboard-activity';

describe('authorized dashboard summaries', () => {
  it('counts only supplied records within the selected calendar period, excluding future dates', () => {
    const now = new Date(2026, 10, 1, 12);
    const records = [
      { created_at: new Date(2026, 10, 1, 9).toISOString(), status: 'pending' },
      { created_at: new Date(2026, 9, 26, 9).toISOString(), status: 'delivered' },
      { created_at: new Date(2026, 9, 25, 9).toISOString(), status: 'pending' },
      { created_at: new Date(2026, 10, 1, 15).toISOString(), status: 'pending' },
    ];
    expect(activityBuckets(records, 7, now).map(b => b.count)).toEqual([1, 0, 0, 0, 0, 0, 1]);
  });
  it('keeps returned shipments separate from delivered shipments and preserves unknown states', () => {
    const records = ['delivered', 'returned', 'pending', 'in_transit', 'new_status'].map(status => ({ status, created_at: '' }));
    expect(activityDistribution(records, shipmentGroups).map(b => b.count)).toEqual([1, 1, 1, 1, 1]);
  });
  it('represents an empty account as zero rather than sample activity', () => {
    expect(activityBuckets([], 30).reduce((sum, b) => sum + b.count, 0)).toBe(0);
    expect(activityDistribution([], shipmentGroups).every(b => b.count === 0)).toBe(true);
  });
  it('recalculates totals when switching between 7, 30 and 90 days', () => {
    const now = new Date(2026, 10, 1, 12);
    const records = [new Date(2026, 10, 1, 9), new Date(2026, 9, 15, 9), new Date(2026, 7, 20, 9)].map(date => ({ created_at: date.toISOString(), status: 'requested' }));
    expect([7, 30, 90].map(days => activityBuckets(records, days, now).reduce((sum, bucket) => sum + bucket.count, 0))).toEqual([1, 2, 3]);
  });
  it('counts each supplied record exactly once across bucket boundaries', () => {
    const now = new Date(2026, 10, 1, 12);
    const records = Array.from({ length: 30 }, (_, index) => ({ created_at: new Date(2026, 10, 1 - index, 9).toISOString(), status: 'pending' }));
    expect(activityBuckets(records, 30, now).map(bucket => bucket.count)).toEqual([5, 5, 5, 5, 5, 5]);
  });
});