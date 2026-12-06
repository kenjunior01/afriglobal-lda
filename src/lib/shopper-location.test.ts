import { describe, expect, it } from 'vitest';
import { coarseLocationRequest } from './shopper-location';
describe('shopper location privacy', () => {
  it('sends only coarse coordinates with no exact-device precision', () => {
    expect(coarseLocationRequest({ lat: -25.965312, lng: 32.589123, accuracy: 7 })).toEqual({ lat: -25.97, lng: 32.59, accuracy: 1000 });
  });
  it('rejects invalid coordinates and negative or unusable accuracy', () => {
    for (const value of [NaN, Infinity, 91]) expect(coarseLocationRequest({ lat: value, lng: 32, accuracy: 10 })).toBeNull();
    for (const value of [-1, NaN, Infinity, 50001]) expect(coarseLocationRequest({ lat: 10, lng: 32, accuracy: value })).toBeNull();
    expect(coarseLocationRequest({ lat: 10, lng: 181, accuracy: 10 })).toBeNull();
  });
});