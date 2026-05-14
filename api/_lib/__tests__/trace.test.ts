import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { sanitizePII, sanitizeObject, createTraceEntry, logTrace } from '../trace'

describe('sanitizePII', () => {
  it('redacts email', () => {
    expect(sanitizePII('contact me at osk@example.com')).toBe('contact me at [email]')
  })

  it('redacts china mobile with +86 prefix', () => {
    expect(sanitizePII('call +8613812345678 now')).toBe('call [phone] now')
  })

  it('redacts china mobile without prefix', () => {
    expect(sanitizePII('call 13812345678')).toBe('call [phone]')
  })

  it('preserves normal text', () => {
    expect(sanitizePII('hello world')).toBe('hello world')
  })

  it('redacts multiple PII in same string', () => {
    expect(sanitizePII('osk@a.com 18812345678')).toBe('[email] [phone]')
  })
})

describe('sanitizeObject', () => {
  it('redacts nested string fields', () => {
    const input = { name: 'Osk', email: 'osk@a.com', tags: ['ok', '13812345678'] }
    const out = sanitizeObject(input)
    expect(out).toEqual({ name: 'Osk', email: '[email]', tags: ['ok', '[phone]'] })
  })

  it('handles deeply nested objects', () => {
    const input = { user: { contact: { email: 'a@b.com' } } }
    const out = sanitizeObject(input)
    expect(out).toEqual({ user: { contact: { email: '[email]' } } })
  })

  it('preserves non-string types', () => {
    const input = { count: 42, active: true, items: null }
    expect(sanitizeObject(input)).toEqual(input)
  })
})

describe('createTraceEntry', () => {
  it('records latency from startTime', () => {
    const start = Date.now() - 100
    const entry = createTraceEntry({
      traceId: 'abc',
      step: 'A1',
      input: { text: 'hello' },
      output: null,
      startTime: start,
      status: 'success',
    })
    expect(entry.traceId).toBe('abc')
    expect(entry.step).toBe('A1')
    expect(entry.latencyMs).toBeGreaterThanOrEqual(100)
    expect(entry.status).toBe('success')
  })

  it('sanitizes input PII before storing', () => {
    const entry = createTraceEntry({
      traceId: 'x',
      step: 'A1',
      input: { user: 'osk@example.com' },
      output: null,
      startTime: Date.now(),
      status: 'success',
    })
    expect((entry.input as { user: string }).user).toBe('[email]')
  })

  it('includes ISO timestamp', () => {
    const entry = createTraceEntry({
      traceId: 'x',
      step: 'A1',
      input: {},
      output: null,
      startTime: Date.now(),
      status: 'success',
    })
    expect(entry.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })
})

describe('logTrace', () => {
  let logSpy: ReturnType<typeof vi.spyOn>
  let errorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    logSpy.mockRestore()
    errorSpy.mockRestore()
  })

  it('writes success entries to console.log', () => {
    const entry = createTraceEntry({
      traceId: 'x',
      step: 'A1',
      input: {},
      output: null,
      startTime: Date.now(),
      status: 'success',
    })
    logTrace(entry)
    expect(logSpy).toHaveBeenCalledWith(
      '[trace]',
      expect.stringContaining('"status":"success"'),
    )
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('writes failed entries to console.error', () => {
    const entry = createTraceEntry({
      traceId: 'x',
      step: 'A1',
      input: {},
      output: null,
      startTime: Date.now(),
      status: 'failed',
      error: 'timeout',
    })
    logTrace(entry)
    expect(errorSpy).toHaveBeenCalledWith(
      '[trace]',
      expect.stringContaining('"status":"failed"'),
    )
    expect(logSpy).not.toHaveBeenCalled()
  })

  it('writes retry entries to console.log (non-failed)', () => {
    const entry = createTraceEntry({
      traceId: 'x',
      step: 'A1',
      input: {},
      output: null,
      startTime: Date.now(),
      status: 'retry',
    })
    logTrace(entry)
    expect(logSpy).toHaveBeenCalled()
    expect(errorSpy).not.toHaveBeenCalled()
  })
})
