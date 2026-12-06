import { describe, expect, it } from 'vitest';
import { journeyPosition, trackingFlows } from './tracking-journey';
describe('tracking journeys', () => {
  it('keeps the six shipment stages from Rastrear', () => {
    expect(trackingFlows.shipment).toEqual(['pending', 'collected', 'in_transit', 'arrived_hub', 'out_for_delivery', 'delivered']);
    expect(journeyPosition('shipment', 'in_transit').progress).toBe(40);
  });
  it('does not show returned shipments as delivered', () => {
    expect(journeyPosition('shipment', 'returned')).toEqual({ index: -1, progress: 0, exceptional: true });
  });
  it('uses purchase stages separately from transport stages', () => {
    expect(journeyPosition('shopper', 'purchased').index).toBe(2);
    expect(journeyPosition('market', 'handed_to_afriglobal').index).toBe(2);
  });
  it('does not invent progress for cancelled or unknown orders', () => {
    expect(journeyPosition('shopper', 'cancelled').exceptional).toBe(true);
    expect(journeyPosition('market', 'unknown').progress).toBe(0);
  });
});