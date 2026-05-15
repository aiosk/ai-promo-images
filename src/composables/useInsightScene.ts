/**
 * useInsightScene · AI 创意洞察·场景 (A7) 调用 composable
 * 对应 CLAUDE.md M7.1 / 宪法 B4.2
 */

import { ref, type Ref } from 'vue'
import { callInsightScene } from '@/agents/client'
import type { GeneratedScene } from '@/types/api'

export type InsightState = 'idle' | 'calling' | 'success' | 'failed'

export interface UseInsightSceneReturn {
  state: Ref<InsightState>
  error: Ref<string | null>
  traceId: Ref<string | null>
  failedStep: Ref<string | null>
  generate: (params: {
    productName: string
    productCategory: string
    description: string
  }) => Promise<GeneratedScene | null>
  reset: () => void
}

export function useInsightScene(): UseInsightSceneReturn {
  const state = ref<InsightState>('idle')
  const error = ref<string | null>(null)
  const traceId = ref<string | null>(null)
  const failedStep = ref<string | null>(null)

  async function generate(params: {
    productName: string
    productCategory: string
    description: string
  }): Promise<GeneratedScene | null> {
    if (params.description.trim().length === 0) return null
    state.value = 'calling'
    error.value = null
    traceId.value = null
    failedStep.value = null

    const res = await callInsightScene({
      productName: params.productName,
      productCategory: params.productCategory,
      description: params.description.trim(),
    })

    if (res.ok) {
      state.value = 'success'
      traceId.value = res.data.traceId
      // eslint-disable-next-line no-console
      console.log('[insight-scene] success', {
        traceId: res.data.traceId,
        scene: res.data.scene,
      })
      return res.data.scene
    }

    state.value = 'failed'
    error.value = res.error
    traceId.value = res.traceId ?? null
    failedStep.value = res.failedStep ?? null
    // eslint-disable-next-line no-console
    console.error('[insight-scene] failed', res)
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
