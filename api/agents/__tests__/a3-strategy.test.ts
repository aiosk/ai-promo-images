import { describe, it, expect } from 'vitest'
import { validateA3Output } from '../a3-strategy'

describe('validateA3Output', () => {
  it('accepts valid strategies', () => {
    const raw = {
      strategies: [
        { sceneKey: 'morning', points: ['主图右上角放倒计时', '使用米色调'] },
      ],
    }
    const out = validateA3Output(raw)
    expect(out.strategies).toHaveLength(1)
    expect(out.strategies[0].points).toHaveLength(2)
  })

  it('throws when not an object', () => {
    expect(() => validateA3Output(null)).toThrow('not an object')
  })

  it('throws when strategies not an array', () => {
    expect(() => validateA3Output({ strategies: 'oops' })).toThrow('must be an array')
  })

  it('throws when strategies is empty', () => {
    expect(() => validateA3Output({ strategies: [] })).toThrow('out of range')
  })

  it('throws when strategies exceeds 8', () => {
    const sts = Array.from({ length: 9 }, (_, i) => ({
      sceneKey: `k${i}`,
      points: ['a'],
    }))
    expect(() => validateA3Output({ strategies: sts })).toThrow('out of range')
  })

  it('throws when an item is not an object', () => {
    expect(() => validateA3Output({ strategies: ['oops'] })).toThrow('not an object')
  })

  it('throws when sceneKey missing', () => {
    expect(() =>
      validateA3Output({ strategies: [{ points: ['a'] }] }),
    ).toThrow('sceneKey missing')
  })

  it('throws when points not non-empty array', () => {
    expect(() =>
      validateA3Output({ strategies: [{ sceneKey: 'k', points: [] }] }),
    ).toThrow('non-empty array')
    expect(() =>
      validateA3Output({ strategies: [{ sceneKey: 'k', points: 'no' }] }),
    ).toThrow('non-empty array')
  })

  it('throws when points contains non-string', () => {
    expect(() =>
      validateA3Output({ strategies: [{ sceneKey: 'k', points: ['x', 0] }] }),
    ).toThrow('only strings')
  })
})
