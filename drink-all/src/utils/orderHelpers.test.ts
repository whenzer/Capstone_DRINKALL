import { describe, it, expect } from 'vitest';
import { canCancelOrderStatus } from './orderHelpers';

describe('canCancelOrderStatus', () => {
  it('returns true for Pending', () => expect(canCancelOrderStatus('Pending')).toBe(true));
  it('returns true for Paid', () => expect(canCancelOrderStatus('Paid')).toBe(true));
  it('returns true for For Pickup (case-insensitive)', () => expect(canCancelOrderStatus('For Pickup')).toBe(true));
  it('returns false for Processing', () => expect(canCancelOrderStatus('Processing')).toBe(false));
  it('returns false for Delivered', () => expect(canCancelOrderStatus('Delivered')).toBe(false));
  it('returns false for empty or null', () => {
    expect(canCancelOrderStatus('')).toBe(false);
    expect(canCancelOrderStatus(null)).toBe(false);
    expect(canCancelOrderStatus(undefined)).toBe(false);
  });
});
