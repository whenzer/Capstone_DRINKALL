import { describe, it, expect } from 'vitest';
import { canMarkPickedUp } from './adminOrderHelpers';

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
