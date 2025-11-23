import { describe, it, expect } from 'vitest'
import buildRatingPayload from './buildRatingPayload'

describe('buildRatingPayload', () => {
  it('includes anonymous when provided true', () => {
    const payload = buildRatingPayload({ orderId: 'o-1', star: 5, review: 'Great', anonymous: true } as any);
    expect(payload.orderId).toBe('o-1');
    expect(payload.star).toBe(5);
    expect(payload.review).toBe('Great');
    expect(payload.anonymous).toBe(true);
  })

  it('includes anonymous when provided false', () => {
    const payload = buildRatingPayload({ orderId: 'o-2', star: 3, anonymous: false } as any);
    expect(payload.orderId).toBe('o-2');
    expect(payload.star).toBe(3);
    expect(payload.anonymous).toBe(false);
    expect(payload.review).toBeUndefined();
  })

  it('omits review when empty', () => {
    const payload = buildRatingPayload({ orderId: 'o-3', star: 4, review: '   ' } as any);
    expect(payload.review).toBeUndefined();
  })
})
