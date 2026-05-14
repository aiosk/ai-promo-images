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

import handler from '../pipeline'
import { AgentError } from '../../_lib/runAgent'

function mockTrace(step: TraceStep): TraceEntry {
  return {
    traceId: 't',
    step,
    input: {},
    output: null,
    latencyMs: 0,
    status: 'success',
    timestamp: '2026-01-01T00:00:00.000Z',
  }
}

function makeReq(method: string, body?: unknown) {
  return { method, body } as unknown as Parameters<typeof handler>[0]
}

interface ResState {
  statusCode: number
  body: unknown
}

function makeRes(): { res: Parameters<typeof handler>[1]; state: ResState } {
  const state: ResState = { statusCode: 0, body: null }
  const res = {
    status(c: number) {
      state.statusCode = c
      return this
    },
    json(b: unknown) {
      state.body = b
      return this
    },
  } as unknown as Parameters<typeof handler>[1]
  return { res, state }
}

function mockAllSuccess() {
  mocks.runA1.mockResolvedValue({
    output: { sceneTags: [] },
    trace: mockTrace('A1'),
  })
  mocks.runA2.mockResolvedValue({
    output: { visualElements: [] },
    trace: mockTrace('A2'),
  })
  mocks.runA3.mockResolvedValue({
    output: { strategies: [] },
    trace: mockTrace('A3'),
  })
  mocks.runA4.mockResolvedValue({
    output: { prompts: [] },
    trace: mockTrace('A4'),
  })
  mocks.runA5.mockResolvedValue({
    output: { results: [], allOk: true },
    trace: mockTrace('A5'),
  })
}

describe('pipeline handler', () => {
  beforeEach(() => {
    Object.values(mocks).forEach((m) => m.mockReset())
  })

  it('rejects non-POST methods with 405', async () => {
    const req = makeReq('GET')
    const { res, state } = makeRes()
    await handler(req, res)
    expect(state.statusCode).toBe(405)
  })

  it('rejects malformed body with 400', async () => {
    const req = makeReq('POST', { foo: 'bar' })
    const { res, state } = makeRes()
    await handler(req, res)
    expect(state.statusCode).toBe(400)
  })

  it('rejects missing body with 400', async () => {
    const req = makeReq('POST', undefined)
    const { res, state } = makeRes()
    await handler(req, res)
    expect(state.statusCode).toBe(400)
  })

  it('returns 200 with pipeline output on success', async () => {
    mockAllSuccess()
    const req = makeReq('POST', {
      productName: 'X',
      productCategory: 'c',
      channel: 'ztc',
      comments: [],
    })
    const { res, state } = makeRes()
    await handler(req, res)
    expect(state.statusCode).toBe(200)
    const body = state.body as { traces: unknown[]; complianceOk: boolean }
    expect(body.traces).toHaveLength(5)
    expect(body.complianceOk).toBe(true)
  })

  it('returns 500 with PipelineError fields on agent failure', async () => {
    mocks.runA1.mockRejectedValue(new AgentError('A1 fail', mockTrace('A1')))
    const req = makeReq('POST', {
      productName: 'X',
      productCategory: 'c',
      channel: 'ztc',
      comments: [],
    })
    const { res, state } = makeRes()
    await handler(req, res)
    expect(state.statusCode).toBe(500)
    const body = state.body as { failedStep: string }
    expect(body.failedStep).toBe('A1')
  })

  it('returns 500 with generic error on unexpected throw', async () => {
    mocks.runA1.mockResolvedValue({
      output: { sceneTags: [] },
      trace: mockTrace('A1'),
    })
    mocks.runA2.mockRejectedValue(new Error('unexpected boom'))
    const req = makeReq('POST', {
      productName: 'X',
      productCategory: 'c',
      channel: 'ztc',
      comments: [],
    })
    const { res, state } = makeRes()
    await handler(req, res)
    expect(state.statusCode).toBe(500)
  })
})
