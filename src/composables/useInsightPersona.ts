/**
 * useInsightPersona · AI 创意洞察·人群 (A6) 调用 composable
 * 对应 CLAUDE.md M7.1 / 宪法 B4.1
 *
 * 行为规则:
 * - If 未调用 generate → state = 'idle'
 * - If 调用 generate → state = 'calling'
 * - If 调用成功 → state = 'success', persona/traceId 填充, 返回 persona 给调用方
 * - If 调用失败 → state = 'failed', error 填充
 * - If 调用 reset → state = 'idle', 所有字段清空
 */

import { ref, type Ref } from 'vue'
import { callInsightPersona } from '@/agents/client'
import type { GeneratedPersona } from '@/types/api'

export type InsightState = 'idle' | 'calling' | 'success' | 'failed'

export interface UseInsightPersonaReturn {
  state: Ref<InsightState>
  error: Ref<string | null>
  traceId: Ref<string | null>
  failedStep: Ref<string | null>
  generate: (params: {
    productName: string
    productCategory: string
    description: string
  }) => Promise<GeneratedPersona | null>
  reset: () => void
}

export function useInsightPersona(): UseInsightPersonaReturn {
  const state = ref<InsightState>('idle')
  const error = ref<string | null>(null)
  const traceId = ref<string | null>(null)
  const failedStep = ref<string | null>(null)

  async function generate(params: {
    productName: string
    productCategory: string
    description: string
  }): Promise<GeneratedPersona | null> {
    if (params.description.trim().length === 0) return null
    state.value = 'calling'
    error.value = null
    traceId.value = null
    failedStep.value = null

    const res = await callInsightPersona({
      productName: params.productName,
      productCategory: params.productCategory,
      description: params.description.trim(),
    })

    if (res.ok) {
      state.value = 'success'
      traceId.value = res.data.traceId
      // eslint-disable-next-line no-console
      console.log('[insight-persona] success', {
        traceId: res.data.traceId,
        persona: res.data.persona,
      })
      return res.data.persona
    }

    state.value = 'failed'
    error.value = res.error
    traceId.value = res.traceId ?? null
    failedStep.value = res.failedStep ?? null
    // eslint-disable-next-line no-console
    console.error('[insight-persona] failed', res)
    return null
  }

  function reset(): void {
    state.value = 'idle'
    error.value = null
    traceId.value = null
    failedStep.value = null
  }

  return { state, error, traceId, failedStep, generate, reset }
}
