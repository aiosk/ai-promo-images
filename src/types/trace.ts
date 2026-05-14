/**
 * Trace 日志类型 · 对应 CLAUDE.md M7.3
 * 前后端共用 (前端通过 client.ts 接收, 后端 pipeline 生成)
 */

export type TraceStep = 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6' | 'A7' | 'A8'

export type TraceStatus = 'success' | 'retry' | 'failed'

export interface TraceEntry {
  traceId: string
  step: TraceStep
  input: Record<string, unknown>
  output: Record<string, unknown> | null
  latencyMs: number
  status: TraceStatus
  error?: string
  timestamp: string
}
