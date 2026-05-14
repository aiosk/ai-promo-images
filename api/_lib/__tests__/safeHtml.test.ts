import { describe, it, expect } from 'vitest'
import { escapeHtml } from '../safeHtml'

describe('escapeHtml', () => {
  it('escapes script tag', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;&#x2F;script&gt;',
    )
  })

  it('preserves safe characters', () => {
    expect(escapeHtml('hello world 123')).toBe('hello world 123')
  })

  it('escapes ampersand without double-escaping', () => {
    expect(escapeHtml('A & B')).toBe('A &amp; B')
  })

  it('handles empty string', () => {
    expect(escapeHtml('')).toBe('')
  })

  it('escapes both quote types', () => {
    expect(escapeHtml(`O'Brien said "hi"`)).toBe('O&#39;Brien said &quot;hi&quot;')
  })
})
