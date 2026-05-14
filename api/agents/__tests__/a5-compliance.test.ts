import { describe, it, expect } from 'vitest'
import { validateA5Output } from '../a5-compliance'

describe('validateA5Output', () => {
  it('accepts valid results with allOk=true', () => {
    const raw = {
      results: [
        { sceneKey: 'k1', ok: true, reason: '', suggestion: '' },
        { sceneKey: 'k2', ok: true },
      ],
      allOk: true,
    }
    const out = validateA5Output(raw)
    expect(out.allOk).toBe(true)
    expect(out.results).toHaveLength(2)
    expect(out.results[0].reason).toBeUndefined()
    expect(out.results[0].suggestion).toBeUndefined()
  })

  it('accepts valid results with allOk=false and reasons', () => {
    const raw = {
      results: [
        {
          sceneKey: 'k1',
          ok: false,
          reason: '含违规词「绝对」',
          suggestion: '改为"显著"',
        },
      ],
      allOk: false,
    }
    const out = validateA5Output(raw)
    expect(out.allOk).toBe(false)
    expect(out.results[0].reason).toBe('含违规词「绝对」')
    expect(out.results[0].suggestion).toBe('改为"显著"')
  })

  it('throws when not an object', () => {
    expect(() => validateA5Output(null)).toThrow('not an object')
  })

  it('throws when results not an array', () => {
    expect(() => validateA5Output({ results: 'oops', allOk: true })).toThrow('must be an array')
  })

  it('throws when results is empty', () => {
    expect(() => validateA5Output({ results: [], allOk: true })).toThrow('out of range')
  })

  it('throws when results exceeds 8', () => {
    const rs = Array.from({ length: 9 }, (_, i) => ({ sceneKey: `k${i}`, ok: true }))
    expect(() => validateA5Output({ results: rs, allOk: true })).toThrow('out of range')
  })

  it('throws when allOk is not boolean', () => {
    expect(() =>
      validateA5Output({ results: [{ sceneKey: 'k', ok: true }], allOk: 'yes' }),
    ).toThrow('allOk must be boolean')
  })

  it('throws when an item is not an object', () => {
    expect(() =>
      validateA5Output({ results: ['oops'], allOk: true }),
    ).toThrow('not an object')
  })

  it('throws when sceneKey missing', () => {
    expect(() =>
      validateA5Output({ results: [{ ok: true }], allOk: true }),
    ).toThrow('sceneKey missing')
  })

  it('throws when ok is not boolean', () => {
    expect(() =>
      validateA5Output({
        results: [{ sceneKey: 'k', ok: 'yes' }],
        allOk: true,
      }),
    ).toThrow('ok must be boolean')
  })
})
