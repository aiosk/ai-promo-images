/**
 * Agent 运行器 · 统一编排 5+3 个 Agent 的调用流程
 * 守 CLAUDE.md M7.2 (trace + 重试 + 超时), M7.4 (PII), M9.2 (合规)
 */

import { callDeepSeekJSON, type ChatMessage, type CallOpts } from '../agents/_client.js'
import { createTraceEntry, logTrace } from './trace.js'
import type { TraceEntry, TraceStep } from '../../src/types/trace.js'

export interface AgentDef<TIn, TOut> {
  step: TraceStep
  systemPrompt: string
  buildUserPrompt: (input: TIn) => string
  callOpts: CallOpts
  validateOutput: (raw: unknown) => TOut
}

export interface AgentResult<TOut> {
  output: TOut
  trace: TraceEntry
}

export class AgentError extends Error {
  constructor(message: string, public readonly trace: TraceEntry) {
    super(message)
    this.name = 'AgentError'
  }
}

export async function runAgent<TIn extends object, TOut>(
  def: AgentDef<TIn, TOut>,
  input: TIn,
  traceId: string,
): Promise<AgentResult<TOut>> {
  const startTime = Date.now()
  const inputRecord = input as unknown as Record<string, unknown>
  const messages: ChatMessage[] = [
    { role: 'system', content: def.systemPrompt },
    { role: 'user', content: def.buildUserPrompt(input) },
  ]

  try {
    const raw = await callDeepSeekJSON<unknown>(messages, def.callOpts)
    const output = def.validateOutput(raw)
    const trace = createTraceEntry({
      traceId,
      step: def.step,
      input: inputRecord,
      output: output as unknown as Record<string, unknown>,
      startTime,
      status: 'success',
    })
    logTrace(trace)
    return { output, trace }
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e)
    const trace = createTraceEntry({
      traceId,
      step: def.step,
      input: inputRecord,
      output: null,
      startTime,
      status: 'failed',
      error,
    })
    logTrace(trace)
    throw new AgentError(error, trace)
  }
}
