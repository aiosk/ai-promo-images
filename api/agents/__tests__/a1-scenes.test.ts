import { describe, it, expect } from 'vitest'
import { validateA1Output } from '../a1-scenes'

describe('validateA1Output', () => {
  it('accepts valid sceneTags array', () => {
    const raw = {
      sceneTags: [
        { key: 'morning_rush', label: '早八急救', rationale: '评论提到「早八」「赶时间」' },
        { key: 'date_night', label: '约会前急救', rationale: '评论提到「约会前」「毛孔」' },
      ],
    }
    const out = validateA1Output(raw)
    expect(out.sceneTags).toHaveLength(2)
    expect(out.sceneTags[0].key).toBe('morning_rush')
  })

  it('throws when not an object', () => {
    expect(() => validateA1Output('not object')).toThrow('not an object')
    expect(() => validateA1Output(null)).toThrow('not an object')
  })

  it('throws when sceneTags is not an array', () => {
    expect(() => validateA1Output({ sceneTags: 'oops' })).toThrow('must be an array')
  })

  it('throws when sceneTags is empty', () => {
    expect(() => validateA1Output({ sceneTags: [] })).toThrow('out of range')
  })

  it('throws when sceneTags exceeds 8', () => {
    const tags = Array.from({ length: 9 }, (_, i) => ({
      key: `k${i}`,
      label: `l${i}`,
      rationale: `r${i}`,
    }))
    expect(() => validateA1Output({ sceneTags: tags })).toThrow('out of range')
  })

  it('throws when a tag is missing key', () => {
    expect(() =>
      validateA1Output({
        sceneTags: [{ label: 'x', rationale: 'y' }],
      }),
    ).toThrow('key missing')
  })

  it('throws when a tag is missing label', () => {
    expect(() =>
      validateA1Output({
        sceneTags: [{ key: 'x', rationale: 'y' }],
      }),
    ).toThrow('label missing')
  })

  it('throws when a tag is missing rationale', () => {
    expect(() =>
      validateA1Output({
        sceneTags: [{ key: 'x', label: 'y' }],
      }),
    ).toThrow('rationale missing')
  })

  it('throws when a tag is not an object', () => {
    expect(() =>
      validateA1Output({ sceneTags: ['not object'] }),
    ).toThrow('not an object')
  })
})
