/**
 * Trace 日志工具 · CLAUDE.md M7.3 / M7.4
 * 结构化日志 + PII sanitize, 供 pipeline 注入每个 Agent 调用
 */

import type { TraceEntry, TraceStep, TraceStatus } from '../../src/types/trace.js'

const PII_PATTERNS: ReadonlyArray<readonly [RegExp, string]> = [
  [/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[email]'],
  [/(?:\+?86)?1[3-9]\d{9}/g, '[phone]'],
]

export function sanitizePII(text: string): string {
  return PII_PATTERNS.reduce((acc, [re, repl]) => acc.replace(re, repl), text)
}

export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(obj)) {
    out[k] = sanitizeValue(v)
  }
  return out as T
}

function sanitizeValue(v: unknown): unknown {
  if (typeof v === 'string') return sanitizePII(v)
  if (Array.isArray(v)) return v.map(sanitizeValue)
  if (v && typeof v === 'object') return sanitizeObject(v as Record<string, unknown>)
  return v
}

interface CreateTraceArgs {
  traceId: string
  step: TraceStep
  input: Record<string, unknown>
  output: Record<string, unknown> | null
  startTime: number
  status: TraceStatus
  error?: string
}

export function createTraceEntry(args: CreateTraceArgs): TraceEntry {
  return {
    traceId: args.traceId,
    step: args.step,
    input: sanitizeObject(args.input),
    output: args.output,
    latencyMs: Date.now() - args.startTime,
    status: args.status,
    error: args.error,
    timestamp: new Date().toISOString(),
  }
}

// 结构化日志 (非 debug log, M9.5 允许)
export function logTrace(entry: TraceEntry): void {
  const line = {
    traceId: entry.traceId,
    step: entry.step,
    latencyMs: entry.latencyMs,
    status: entry.status,
    error: entry.error,
  }
  if (entry.status === 'failed') {
    console.error('[trace]', JSON.stringify(line))
  } else {
    console.log('[trace]', JSON.stringify(line))
  }
}
