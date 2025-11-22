import { describe, it, expect } from 'vitest'
import buildRegistrationPayload from './registerPayload'

describe('buildRegistrationPayload', () => {
  it('creates payload without address property', () => {
    const payload = buildRegistrationPayload({
      email: 'a@b.com',
      password: 'password123',
      firstname: 'John',
      lastname: 'Doe',
      dateofbirth: '1990-01-01'
    } as any);

    expect((Object.keys(payload) as string[])).not.toContain('address');
    expect(payload.email).toBe('a@b.com');
    expect(payload.contact).toBe('');
    expect(payload.middlename).toBeUndefined();
  })

  it('includes idCard when provided', () => {
    const payload = buildRegistrationPayload({
      email: 'a@b.com',
      password: 'password123',
      firstname: 'John',
      lastname: 'Doe',
      dateofbirth: '1990-01-01',
      idCard: 'data:image/png;base64,AAAA'
    } as any);

    expect(payload.idCard).toBe('data:image/png;base64,AAAA');
  })

  it('uses provided contact when present', () => {
    const payload = buildRegistrationPayload({
      email: 'a@b.com',
      password: 'password123',
      contact: '+639171234567',
      firstname: 'John',
      lastname: 'Doe',
      dateofbirth: '1990-01-01'
    } as any);

    expect(payload.contact).toBe('+639171234567');
  })

  it('includes registrationFlowId when provided', () => {
    const payload = buildRegistrationPayload({
      email: 'a@b.com',
      password: 'password123',
      firstname: 'John',
      lastname: 'Doe',
      dateofbirth: '1990-01-01',
      registrationFlowId: 'flow-123-abc'
    } as any);

    expect(payload.registrationFlowId).toBe('flow-123-abc');
  })
})
