import { describe, it, expect } from 'vitest'
import getReviewerName from './getReviewerName'

describe('getReviewerName', () => {
  it('returns empty for falsy input', () => {
    expect(getReviewerName(null)).toBe('');
  })

  it('returns anonymous label when anonymous flag true', () => {
    const rv = { anonymous: true, reviewerName: 'Alice' };
    expect(getReviewerName(rv)).toBe('-Anonymous User');
  })

  it('prefers explicit reviewerName when not anonymous', () => {
    const rv = { reviewerName: 'Dave' };
    expect(getReviewerName(rv)).toBe('Dave');
  })
})
