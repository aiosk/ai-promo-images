/**
 * 前端 Pipeline 客户端 · CLAUDE.md M7.1 (W4 v1.1)
 * POST /api/agents/pipeline 的薄封装, 友好错误返回 (M9.6)
 */

import type { PipelineInput, PipelineOutput } from '@/types/api'

export type PipelineCallResult =
  | { ok: true; data: PipelineOutput }
  | { ok: false; error: string; failedStep?: string; traceId?: string }

const API_ENDPOINT = '/api/agents/pipeline'

export async function callPipeline(
  input: Omit<PipelineInput, 'traceId'>,
): Promise<PipelineCallResult> {
  try {
    const resp = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    if (!resp.ok) {
      const errBody = (await resp.json().catch(() => ({}))) as Record<string, unknown>
      const message =
        (typeof errBody.message === 'string' && errBody.message) ||
        (typeof errBody.error === 'string' && errBody.error) ||
        `HTTP ${resp.status}`
      return {
        ok: false,
        error: message,
        failedStep:
          typeof errBody.failedStep === 'string' ? errBody.failedStep : undefined,
        traceId: typeof errBody.traceId === 'string' ? errBody.traceId : undefined,
      }
    }
    const data = (await resp.json()) as PipelineOutput
    return { ok: true, data }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    return {
      ok: false,
      error: `网络请求失败: ${message}`,
    }
  }
}
