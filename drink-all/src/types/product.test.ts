import { describe, it, expect } from 'vitest'
import { normalizeProduct, parseMeasurementString, formatMeasurement, getProductCategory } from './product'

describe('parseMeasurementString', () => {
  it('parses simple ml', () => {
    expect(parseMeasurementString('750ml')).toEqual({ num: 750, unit: 'ml' })
  })
  it('parses liters with space and case', () => {
    expect(parseMeasurementString('1 L')).toEqual({ num: 1, unit: 'l' })
  })
  it('returns null for invalid', () => {
    expect(parseMeasurementString('abc')).toBeNull()
  })
})

describe('formatMeasurement', () => {
  it('returns string as-is', () => {
    expect(formatMeasurement('750ml')).toBe('750ml')
  })
  it('formats object', () => {
    expect(formatMeasurement({ num: 0.75, unit: 'L' } as any)).toBe('0.75L')
  })
})

describe('normalizeProduct', () => {
  it('maps legacy category to meta.category and parses measurement', () => {
    const raw = { _id: '1', name: 'Wine', category: 'wine', price: 1000, measurement: '750ml' }
    const p = normalizeProduct(raw)
    expect(getProductCategory(p)).toBe('wine')
    expect(typeof p.measurement).toBe('object')
    expect(formatMeasurement(p.measurement as any)).toBe('750ml')
  })
  it('keeps object measurement intact', () => {
    const raw = { _id: '2', name: 'Whiskey', meta: { category: 'spirits' }, price: 2000, measurement: { num: 1, unit: 'L' } }
    const p = normalizeProduct(raw)
    expect(getProductCategory(p)).toBe('spirits')
    expect(formatMeasurement(p.measurement as any)).toBe('1L')
  })
})
