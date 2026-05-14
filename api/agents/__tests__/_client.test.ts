import { describe, it, expect, vi, beforeEach } from 'vitest'

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
}))

vi.mock('openai', () => ({
  default: class MockOpenAI {
    chat = { completions: { create: mocks.create } }
  },
}))

import { callDeepSeekJSON, config, __resetClient } from '../_client'

describe('callDeepSeekJSON', () => {
  beforeEach(() => {
    process.env.DEEPSEEK_API_KEY = 'sk-test'
    mocks.create.mockReset()
    __resetClient()
    config.retryBackoffMs = 10
  })

  it('returns parsed JSON on first try', async () => {
    mocks.create.mockResolvedValue({
      choices: [{ message: { content: '{"foo":"bar"}' } }],
    })
    const result = await callDeepSeekJSON(
      [{ role: 'user', content: 'hi' }],
      { temperature: 0 },
    )
    expect(result).toEqual({ foo: 'bar' })
    expect(mocks.create).toHaveBeenCalledTimes(1)
  })

  it('retries once on failure and succeeds', async () => {
    mocks.create
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce({
        choices: [{ message: { content: '{"ok":true}' } }],
      })
    const result = await callDeepSeekJSON(
      [{ role: 'user', content: 'hi' }],
      { temperature: 0 },
    )
    expect(result).toEqual({ ok: true })
    expect(mocks.create).toHaveBeenCalledTimes(2)
  })

  it('throws after retry exhausted', async () => {
    mocks.create.mockRejectedValue(new Error('persistent'))
    await expect(
      callDeepSeekJSON([{ role: 'user', content: 'hi' }], { temperature: 0 }),
    ).rejects.toThrow('persistent')
    expect(mocks.create).toHaveBeenCalledTimes(2)
  })

  it('throws on empty content', async () => {
    mocks.create.mockResolvedValue({
      choices: [{ message: { content: '' } }],
    })
    await expect(
      callDeepSeekJSON([{ role: 'user', content: 'hi' }], { temperature: 0 }),
    ).rejects.toThrow('empty content')
  })

  it('passes correct params to OpenAI SDK', async () => {
    mocks.create.mockResolvedValue({
      choices: [{ message: { content: '{}' } }],
    })
    await callDeepSeekJSON(
      [
        { role: 'system', content: 'sys' },
        { role: 'user', content: 'usr' },
      ],
      { temperature: 0.3, maxTokens: 1024 },
    )
    expect(mocks.create).toHaveBeenCalledWith({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: 'sys' },
        { role: 'user', content: 'usr' },
      ],
      temperature: 0.3,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
    })
  })

  it('throws when DEEPSEEK_API_KEY missing', async () => {
    delete process.env.DEEPSEEK_API_KEY
    await expect(
      callDeepSeekJSON([{ role: 'user', content: 'hi' }], { temperature: 0 }),
    ).rejects.toThrow('DEEPSEEK_API_KEY')
  })
})
