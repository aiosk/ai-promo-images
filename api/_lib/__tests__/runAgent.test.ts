import { describe, it, expect, vi, beforeEach } from 'vitest'

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
}))

vi.mock('openai', () => ({
  default: class MockOpenAI {
    chat = { completions: { create: mocks.create } }
  },
}))

import { runAgent } from '../runAgent'
import { config, __resetClient } from '../../agents/_client'

describe('runAgent', () => {
  beforeEach(() => {
    process.env.DEEPSEEK_API_KEY = 'sk-test'
    mocks.create.mockReset()
    __resetClient()
    config.retryBackoffMs = 10
  })

  it('returns output + trace on success', async () => {
    mocks.create.mockResolvedValue({
      choices: [{ message: { content: '{"value":42}' } }],
    })

    const result = await runAgent(
      {
        step: 'A1',
        systemPrompt: 'sys',
        buildUserPrompt: (input: { name: string }) => `name=${input.name}`,
        callOpts: { temperature: 0.3 },
        validateOutput: (raw) => raw as { value: number },
      },
      { name: 'test' },
      'trace-id-1',
    )

    expect(result.output).toEqual({ value: 42 })
    expect(result.trace.traceId).toBe('trace-id-1')
    expect(result.trace.step).toBe('A1')
    expect(result.trace.status).toBe('success')
    expect(result.trace.latencyMs).toBeGreaterThanOrEqual(0)
  })

  it('throws and records failed trace on validation error', async () => {
    mocks.create.mockResolvedValue({
      choices: [{ message: { content: '{"wrong":"shape"}' } }],
    })

    await expect(
      runAgent(
        {
          step: 'A2',
          systemPrompt: 'sys',
          buildUserPrompt: () => 'u',
          callOpts: { temperature: 0 },
          validateOutput: () => {
            throw new Error('schema mismatch')
          },
        },
        { foo: 'bar' },
        'trace-id-2',
      ),
    ).rejects.toThrow('schema mismatch')
  })

  it('passes correct messages to client', async () => {
    mocks.create.mockResolvedValue({
      choices: [{ message: { content: '{}' } }],
    })

    await runAgent(
      {
        step: 'A3',
        systemPrompt: 'SYSTEM',
        buildUserPrompt: (input: { x: number }) => `x=${input.x}`,
        callOpts: { temperature: 0.5, maxTokens: 512 },
        validateOutput: (raw) => raw,
      },
      { x: 7 },
      'trace-id-3',
    )

    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: [
          { role: 'system', content: 'SYSTEM' },
          { role: 'user', content: 'x=7' },
        ],
        temperature: 0.5,
        max_tokens: 512,
      }),
    )
  })
})
