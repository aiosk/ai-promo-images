import { describe, it, expect } from 'vitest'
import { validateA4Output } from '../a4-prompt'

describe('validateA4Output', () => {
  it('accepts valid prompts with negativePrompt', () => {
    const raw = {
      prompts: [
        {
          sceneKey: 'morning',
          prompt: '清晨工位场景,30岁女性手拿小棕瓶, 浅景深特写, 商品广告风格',
          negativePrompt: 'lowres, watermark, distorted hands',
        },
      ],
    }
    const out = validateA4Output(raw)
    expect(out.prompts[0].sceneKey).toBe('morning')
    expect(out.prompts[0].negativePrompt).toContain('lowres')
  })

  it('accepts prompts without negativePrompt', () => {
    const raw = {
      prompts: [{ sceneKey: 'k', prompt: 'some prompt' }],
    }
    const out = validateA4Output(raw)
    expect(out.prompts[0].negativePrompt).toBeUndefined()
  })

  it('throws when not an object', () => {
    expect(() => validateA4Output(null)).toThrow('not an object')
  })

  it('throws when prompts not an array', () => {
    expect(() => validateA4Output({ prompts: 'oops' })).toThrow('must be an array')
  })

  it('throws when prompts is empty', () => {
    expect(() => validateA4Output({ prompts: [] })).toThrow('out of range')
  })

  it('throws when prompts exceeds 8', () => {
    const ps = Array.from({ length: 9 }, (_, i) => ({
      sceneKey: `k${i}`,
      prompt: 'p',
    }))
    expect(() => validateA4Output({ prompts: ps })).toThrow('out of range')
  })

  it('throws when an item is not an object', () => {
    expect(() => validateA4Output({ prompts: ['oops'] })).toThrow('not an object')
  })

  it('throws when sceneKey missing', () => {
    expect(() =>
      validateA4Output({ prompts: [{ prompt: 'p' }] }),
    ).toThrow('sceneKey missing')
  })

  it('throws when prompt missing', () => {
    expect(() =>
      validateA4Output({ prompts: [{ sceneKey: 'k' }] }),
    ).toThrow('prompt missing')
  })

  it('drops empty negativePrompt to undefined', () => {
    const raw = {
      prompts: [{ sceneKey: 'k', prompt: 'p', negativePrompt: '' }],
    }
    expect(validateA4Output(raw).prompts[0].negativePrompt).toBeUndefined()
  })
})
