import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { callPipeline } from '../client'

const baseInput = {
  productId: 'p1',
  productName: 'X',
  productCategory: 'c',
  channel: 'ztc',
  basePersonas: [],
  proPersonas: [],
  scenes: [],
  comments: [],
}

describe('callPipeline', () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns ok=true with data on success', async () => {
    const mockOutput = {
      traceId: 'abc',
      sceneTags: [{ key: 'k', label: 'l', rationale: 'r' }],
      visualElements: [],
      strategies: [],
      prompts: [],
      compliance: [],
      complianceOk: true,
      traces: [],
    }
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => mockOutput,
    })

    const result = await callPipeline(baseInput)

    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data.traceId).toBe('abc')
      expect(result.data.sceneTags).toHaveLength(1)
    }
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/agents/pipeline',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }),
    )
  })

  it('returns ok=false with backend error on 4xx', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Invalid pipeline input' }),
    })

    const result = await callPipeline(baseInput)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBe('Invalid pipeline input')
    }
  })

  it('returns ok=false with PipelineError fields on 500', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({
        traceId: 't-1',
        failedStep: 'A2',
        message: 'A2 failed: bad output',
        traces: [],
      }),
    })

    const result = await callPipeline(baseInput)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBe('A2 failed: bad output')
      expect(result.failedStep).toBe('A2')
      expect(result.traceId).toBe('t-1')
    }
  })

  it('returns friendly network error on fetch throw', async () => {
    fetchMock.mockRejectedValue(new Error('connect ECONNREFUSED'))

    const result = await callPipeline(baseInput)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toContain('网络请求失败')
      expect(result.error).toContain('ECONNREFUSED')
    }
  })

  it('handles non-JSON 5xx response gracefully', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => {
        throw new Error('not json')
      },
    })

    const result = await callPipeline(baseInput)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBe('HTTP 502')
    }
  })
})
