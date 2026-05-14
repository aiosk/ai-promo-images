import { describe, it, expect } from 'vitest'
import { validateA2Output } from '../a2-elements'

describe('validateA2Output', () => {
  it('accepts valid visualElements', () => {
    const raw = {
      visualElements: [
        { sceneKey: 'morning_rush', chips: ['晨光斜射 45 度', '米色床单', '半身近景'] },
      ],
    }
    const out = validateA2Output(raw)
    expect(out.visualElements).toHaveLength(1)
    expect(out.visualElements[0].chips).toEqual([
      '晨光斜射 45 度',
      '米色床单',
      '半身近景',
    ])
  })

  it('throws when not an object', () => {
    expect(() => validateA2Output(null)).toThrow('not an object')
    expect(() => validateA2Output('string')).toThrow('not an object')
  })

  it('throws when visualElements not an array', () => {
    expect(() => validateA2Output({ visualElements: 'oops' })).toThrow('must be an array')
  })

  it('throws when visualElements is empty', () => {
    expect(() => validateA2Output({ visualElements: [] })).toThrow('out of range')
  })

  it('throws when visualElements exceeds 8', () => {
    const els = Array.from({ length: 9 }, (_, i) => ({
      sceneKey: `k${i}`,
      chips: ['a'],
    }))
    expect(() => validateA2Output({ visualElements: els })).toThrow('out of range')
  })

  it('throws when an element is not an object', () => {
    expect(() => validateA2Output({ visualElements: ['oops'] })).toThrow('not an object')
  })

  it('throws when sceneKey missing', () => {
    expect(() =>
      validateA2Output({ visualElements: [{ chips: ['a'] }] }),
    ).toThrow('sceneKey missing')
  })

  it('throws when chips empty or not array', () => {
    expect(() =>
      validateA2Output({ visualElements: [{ sceneKey: 'k', chips: [] }] }),
    ).toThrow('non-empty array')
    expect(() =>
      validateA2Output({ visualElements: [{ sceneKey: 'k', chips: 'no' }] }),
    ).toThrow('non-empty array')
  })

  it('throws when chips contains non-string', () => {
    expect(() =>
      validateA2Output({ visualElements: [{ sceneKey: 'k', chips: ['x', 123] }] }),
    ).toThrow('only strings')
  })
})
