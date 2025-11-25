import { describe, it, expect } from 'vitest';
import { canMarkReadyForPickup, canMarkPickedUp } from './adminOrderHelpers';

describe('canMarkReadyForPickup', () => {
  it('returns true only for For Pickup + Pick Up paymentMethod', () => {
    expect(canMarkReadyForPickup('For Pickup', 'Pick Up')).toBe(true);
    expect(canMarkReadyForPickup('For Pickup', 'pickup')).toBe(true);
    expect(canMarkReadyForPickup('For Pickup', 'PICK UP')).toBe(true);
    expect(canMarkReadyForPickup('For Pickup', 'Card')).toBe(false);
    expect(canMarkReadyForPickup('Processing', 'Pick Up')).toBe(false);
    expect(canMarkReadyForPickup('Paid', 'Pick Up')).toBe(false);
  });

  it('handles null/undefined', () => {
    expect(canMarkReadyForPickup(null, 'Pick Up')).toBe(false);
    expect(canMarkReadyForPickup('For Pickup', null)).toBe(false);
    expect(canMarkReadyForPickup(undefined, undefined)).toBe(false);
  });
});

describe('canMarkPickedUp', () => {
  it('allows marking picked up when status is Ready For Pickup and payment method is Pick Up', () => {
    expect(canMarkPickedUp('Ready For Pickup', 'Pick Up')).toBe(true);
    expect(canMarkPickedUp('Ready For Pickup', 'pickup')).toBe(true);
  });

  it('rejects other statuses or payment methods', () => {
    expect(canMarkPickedUp('For Pickup', 'Pick Up')).toBe(false);
    expect(canMarkPickedUp('Ready For Pickup', 'Card')).toBe(false);
  });
});
