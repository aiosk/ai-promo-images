/**
 * useValidationScore · AI 创意验证·评分 (A8) 调用 composable
 * 对应 PRD §5.5 / 宪法 B4.7
 */

import { ref, type Ref } from 'vue'
import { callValidationScore } from '@/agents/client'
import type { A8Output } from '@/types/api'

export type ValidationState = 'idle' | 'calling' | 'success' | 'failed'

export interface UseValidationScoreReturn {
  state: Ref<ValidationState>
  result: Ref<A8Output | null>
  error: Ref<string | null>
  traceId: Ref<string | null>
  failedStep: Ref<string | null>
  evaluate: (params: {
    productName: string
    productCategory: string
    channel: string
    personaLabel: string
    sceneLabel: string
    imageLabel: string
  }) => Promise<A8Output | null>
  reset: () => void
}

export function useValidationScore(): UseValidationScoreReturn {
  const state = ref<ValidationState>('idle')
  const result = ref<A8Output | null>(null)
  const error = ref<string | null>(null)
  const traceId = ref<string | null>(null)
  const failedStep = ref<string | null>(null)

  async function evaluate(params: {
    productName: string
    productCategory: string
    channel: string
    personaLabel: string
    sceneLabel: string
    imageLabel: string
  }): Promise<A8Output | null> {
    state.value = 'calling'
    result.value = null
    error.value = null
    traceId.value = null
    failedStep.value = null

    const res = await callValidationScore(params)
    if (res.ok) {
      state.value = 'success'
      result.value = res.data.result
      traceId.value = res.data.traceId
      // eslint-disable-next-line no-console
      console.log('[validation-score] success', {
        traceId: res.data.traceId,
        overallScore: res.data.result.overallScore,
      })
      return res.data.result
    }

    state.value = 'failed'
    error.value = res.error
    traceId.value = res.traceId ?? null
    failedStep.value = res.failedStep ?? null
    // eslint-disable-next-line no-console
    console.error('[validation-score] failed', res)
    return null
  }

  function reset(): void {
    state.value = 'idle'
    result.value = null
    error.value = null
    traceId.value = null
    failedStep.value = null
  }

  return { state, result, error, traceId, failedStep, evaluate, reset }
}
