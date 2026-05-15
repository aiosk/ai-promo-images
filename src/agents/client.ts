/**
 * 前端 Pipeline 客户端 · CLAUDE.md M7.1 (W4 v1.1)
 * POST /api/agents/pipeline 的薄封装, 友好错误返回 (M9.6)
 */

import type {
  PipelineInput,
  PipelineOutput,
  InsightPersonaInput,
  InsightPersonaOutput,
  InsightSceneInput,
  InsightSceneOutput,
  ValidationScoreInput,
  ValidationScoreOutput,
} from '@/types/api'

export type PipelineCallResult =
  | { ok: true; data: PipelineOutput }
  | { ok: false; error: string; failedStep?: string; traceId?: string }

export type InsightPersonaCallResult =
  | { ok: true; data: InsightPersonaOutput }
  | { ok: false; error: string; failedStep?: string; traceId?: string }

export type InsightSceneCallResult =
  | { ok: true; data: InsightSceneOutput }
  | { ok: false; error: string; failedStep?: string; traceId?: string }

export type ValidationScoreCallResult =
  | { ok: true; data: ValidationScoreOutput }
  | { ok: false; error: string; failedStep?: string; traceId?: string }

const API_ENDPOINT = '/api/agents/pipeline'
const INSIGHT_PERSONA_ENDPOINT = '/api/agents/insight-persona'
const INSIGHT_SCENE_ENDPOINT = '/api/agents/insight-scene'
const VALIDATION_SCORE_ENDPOINT = '/api/agents/validation-score'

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

/**
 * W7+ AI 创意洞察·人群 (A6) 调用
 * POST /api/agents/insight-persona
 */
export async function callInsightPersona(
  input: Omit<InsightPersonaInput, 'traceId'>,
): Promise<InsightPersonaCallResult> {
  try {
    const resp = await fetch(INSIGHT_PERSONA_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    if (!resp.ok) {
      const errBody = (await resp.json().catch(() => ({}))) as Record<
        string,
        unknown
      >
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
    const data = (await resp.json()) as InsightPersonaOutput
    return { ok: true, data }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    return {
      ok: false,
      error: `网络请求失败: ${message}`,
    }
  }
}

/**
 * W7+ AI 创意洞察·场景 (A7) 调用
 * POST /api/agents/insight-scene
 */
export async function callInsightScene(
  input: Omit<InsightSceneInput, 'traceId'>,
): Promise<InsightSceneCallResult> {
  try {
    const resp = await fetch(INSIGHT_SCENE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    if (!resp.ok) {
      const errBody = (await resp.json().catch(() => ({}))) as Record<
        string,
        unknown
      >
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
    const data = (await resp.json()) as InsightSceneOutput
    return { ok: true, data }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    return {
      ok: false,
      error: `网络请求失败: ${message}`,
    }
  }
}

/**
 * W7+ AI 创意验证·评分 (A8) 调用
 * POST /api/agents/validation-score
 */
export async function callValidationScore(
  input: Omit<ValidationScoreInput, 'traceId'>,
): Promise<ValidationScoreCallResult> {
  try {
    const resp = await fetch(VALIDATION_SCORE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    if (!resp.ok) {
      const errBody = (await resp.json().catch(() => ({}))) as Record<
        string,
        unknown
      >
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
    const data = (await resp.json()) as ValidationScoreOutput
    return { ok: true, data }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    return {
      ok: false,
      error: `网络请求失败: ${message}`,
    }
  }
}
