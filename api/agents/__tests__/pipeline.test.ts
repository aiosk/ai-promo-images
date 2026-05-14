import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { TraceEntry, TraceStep } from '../../../src/types/trace'

const mocks = vi.hoisted(() => ({
  runA1: vi.fn(),
  runA2: vi.fn(),
  runA3: vi.fn(),
  runA4: vi.fn(),
  runA5: vi.fn(),
}))

vi.mock('../a1-scenes', () => ({ runA1: mocks.runA1 }))
vi.mock('../a2-elements', () => ({ runA2: mocks.runA2 }))
vi.mock('../a3-strategy', () => ({ runA3: mocks.runA3 }))
vi.mock('../a4-prompt', () => ({ runA4: mocks.runA4 }))
vi.mock('../a5-compliance', () => ({ runA5: mocks.runA5 }))

import { runPipeline } from '../pipeline'
import { AgentError } from '../../_lib/runAgent'

function mockTrace(step: TraceStep): TraceEntry {
  return {
    traceId: 't',
    step,
    input: {},
    output: null,
    latencyMs: 100,
    status: 'success',
    timestamp: '2026-05-14T00:00:00.000Z',
  }
}

const baseInput = {
  productId: 'p1',
  productName: '雅诗兰黛小棕瓶',
  productCategory: '护肤',
  channel: 'ztc',
  basePersonas: [],
  proPersonas: [],
  scenes: [],
  comments: [],
}

function mockAllSuccess() {
  mocks.runA1.mockResolvedValue({
    output: { sceneTags: [{ key: 'k1', label: 'l1', rationale: 'r1' }] },
    trace: mockTrace('A1'),
  })
  mocks.runA2.mockResolvedValue({
    output: { visualElements: [{ sceneKey: 'k1', chips: ['c1'] }] },
    trace: mockTrace('A2'),
  })
  mocks.runA3.mockResolvedValue({
    output: { strategies: [{ sceneKey: 'k1', points: ['p1'] }] },
    trace: mockTrace('A3'),
  })
  mocks.runA4.mockResolvedValue({
    output: { prompts: [{ sceneKey: 'k1', prompt: 'pp' }] },
    trace: mockTrace('A4'),
  })
  mocks.runA5.mockResolvedValue({
    output: { results: [{ sceneKey: 'k1', ok: true }], allOk: true },
    trace: mockTrace('A5'),
  })
}

describe('runPipeline', () => {
  beforeEach(() => {
    Object.values(mocks).forEach((m) => m.mockReset())
  })

  it('runs A1-A5 in order and aggregates outputs', async () => {
    mockAllSuccess()

    const out = await runPipeline(baseInput)

    expect(mocks.runA1).toHaveBeenCalledTimes(1)
    expect(mocks.runA5).toHaveBeenCalledTimes(1)

    const orders = [
      mocks.runA1.mock.invocationCallOrder[0],
      mocks.runA2.mock.invocationCallOrder[0],
      mocks.runA3.mock.invocationCallOrder[0],
      mocks.runA4.mock.invocationCallOrder[0],
      mocks.runA5.mock.invocationCallOrder[0],
    ]
    expect(orders).toEqual([...orders].sort((a, b) => a - b))

    expect(out.traces).toHaveLength(5)
    expect(out.complianceOk).toBe(true)
    expect(out.sceneTags[0].key).toBe('k1')
    expect(out.compliance[0].ok).toBe(true)
  })

  it('shares single traceId across all steps', async () => {
    mockAllSuccess()

    const out = await runPipeline({ ...baseInput, traceId: 'custom-id' })

    expect(out.traceId).toBe('custom-id')
    expect(mocks.runA1.mock.calls[0][1]).toBe('custom-id')
    expect(mocks.runA2.mock.calls[0][1]).toBe('custom-id')
    expect(mocks.runA3.mock.calls[0][1]).toBe('custom-id')
    expect(mocks.runA4.mock.calls[0][1]).toBe('custom-id')
    expect(mocks.runA5.mock.calls[0][1]).toBe('custom-id')
  })

  it('generates traceId when not provided', async () => {
    mockAllSuccess()
    const out = await runPipeline(baseInput)
    expect(out.traceId).toHaveLength(12)
    expect(out.traceId).toMatch(/^[a-zA-Z0-9]+$/)
  })

  it('throws PipelineError with collected traces when A2 fails', async () => {
    mocks.runA1.mockResolvedValue({
      output: { sceneTags: [] },
      trace: mockTrace('A1'),
    })
    mocks.runA2.mockRejectedValue(
      new AgentError('A2 failed: schema mismatch', mockTrace('A2')),
    )

    await expect(runPipeline(baseInput)).rejects.toMatchObject({
      failedStep: 'A2',
      message: 'A2 failed: schema mismatch',
      traces: expect.arrayContaining([
        expect.objectContaining({ step: 'A1' }),
        expect.objectContaining({ step: 'A2' }),
      ]),
    })
    expect(mocks.runA3).not.toHaveBeenCalled()
  })

  it('uses brandTone default when not provided', async () => {
    mockAllSuccess()
    await runPipeline(baseInput)
    expect(mocks.runA3.mock.calls[0][0]).toMatchObject({
      brandTone: '现代简约',
    })
  })

  it('uses provided brandTone when given', async () => {
    mockAllSuccess()
    await runPipeline({ ...baseInput, brandTone: '优雅奢宠' })
    expect(mocks.runA3.mock.calls[0][0]).toMatchObject({
      brandTone: '优雅奢宠',
    })
  })

  it('propagates A5 complianceOk=false to output', async () => {
    mocks.runA1.mockResolvedValue({
      output: { sceneTags: [{ key: 'k1', label: 'l', rationale: 'r' }] },
      trace: mockTrace('A1'),
    })
    mocks.runA2.mockResolvedValue({
      output: { visualElements: [{ sceneKey: 'k1', chips: ['c'] }] },
      trace: mockTrace('A2'),
    })
    mocks.runA3.mockResolvedValue({
      output: { strategies: [{ sceneKey: 'k1', points: ['p'] }] },
      trace: mockTrace('A3'),
    })
    mocks.runA4.mockResolvedValue({
      output: { prompts: [{ sceneKey: 'k1', prompt: 'p' }] },
      trace: mockTrace('A4'),
    })
    mocks.runA5.mockResolvedValue({
      output: {
        results: [{ sceneKey: 'k1', ok: false, reason: '含违规词' }],
        allOk: false,
      },
      trace: mockTrace('A5'),
    })

    const out = await runPipeline(baseInput)

    expect(out.complianceOk).toBe(false)
    expect(out.compliance[0].reason).toBe('含违规词')
  })
})
