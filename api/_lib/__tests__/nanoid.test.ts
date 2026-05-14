import { describe, it, expect } from 'vitest'
import { generateTraceId } from '../nanoid'

describe('generateTraceId', () => {
  it('returns a 12-char string', () => {
    expect(generateTraceId()).toHaveLength(12)
  })

  it('returns unique values across 1000 samples', () => {
    const ids = new Set(Array.from({ length: 1000 }, () => generateTraceId()))
    expect(ids.size).toBe(1000)
  })

  it('contains only alphanumeric characters', () => {
    for (let i = 0; i < 100; i++) {
      expect(generateTraceId()).toMatch(/^[a-zA-Z0-9]+$/)
    }
  })
})
