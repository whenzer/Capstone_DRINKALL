import { describe, it, expect } from 'vitest'
import parseMeasurementToMl, { CATEGORY_SHOT_ML } from './volume'

describe('parseMeasurementToMl', () => {
  it('handles string ml', () => {
    const r = parseMeasurementToMl('750ml', 'spirits')
    expect(r.ml).toBeCloseTo(750)
    // default spirits shot is 44ml => ~17 shots
    expect(r.shots).toBe(17)
  })
  it('handles liters', () => {
    const r = parseMeasurementToMl('1L', 'wine')
    expect(r.ml).toBeCloseTo(1000)
    expect(r.shots).toBe(Math.round(1000 / CATEGORY_SHOT_ML.wine))
  })
  it('handles ounces', () => {
    const r = parseMeasurementToMl('12oz', 'beer')
    expect(r.ml!).toBeGreaterThan(350)
    expect(r.ml!).toBeLessThan(360)
    expect(r.shots).toBe(Math.round((r.ml || 0) / CATEGORY_SHOT_ML.beer))
  })
  it('handles object input', () => {
    const r = parseMeasurementToMl({ num: 0.75, unit: 'L' }, 'spirits')
    expect(r.ml).toBeCloseTo(750)
    expect(r.formatted).toBe('750 ml')
  })
  it('returns nulls for invalid', () => {
    const r = parseMeasurementToMl('abc')
    expect(r.ml).toBeNull()
    expect(r.shots).toBeNull()
  })
  it('honors explicit shot size', () => {
    const r = parseMeasurementToMl('300ml', 'spirits', 30)
    expect(r.shots).toBe(10)
  })
})
