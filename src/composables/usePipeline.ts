/**
 * usePipeline · 后端 Agent Pipeline 调用 composable
 * 对应 CLAUDE.md M7.1 / PRD §7
 *
 * 行为规则:
 * - If 未调用 start → state = 'idle'
 * - If 调用 start → state = 'calling', 重置其他字段
 * - If 调用成功 → state = 'success', result/traceId 填充
 * - If 调用失败 → state = 'failed', error/failedStep 填充
 * - If 调用 reset → state = 'idle', 所有字段清空
 *
 * 不阻塞 UI: 调用方应并行启动 UI 动画 + pipeline, 状态独立展示
 */

import { ref, type Ref } from 'vue'
import { callPipeline } from '@/agents/client'
import type { PipelineInput, PipelineOutput } from '@/types/api'

export type PipelineState = 'idle' | 'calling' | 'success' | 'failed'

export interface UsePipelineReturn {
  state: Ref<PipelineState>
  result: Ref<PipelineOutput | null>
  error: Ref<string | null>
  traceId: Ref<string | null>
  failedStep: Ref<string | null>
  start: (input: Omit<PipelineInput, 'traceId'>) => Promise<void>
  reset: () => void
}

export function usePipeline(): UsePipelineReturn {
  const state = ref<PipelineState>('idle')
  const result = ref<PipelineOutput | null>(null)
  const error = ref<string | null>(null)
  const traceId = ref<string | null>(null)
  const failedStep = ref<string | null>(null)

  async function start(input: Omit<PipelineInput, 'traceId'>): Promise<void> {
    state.value = 'calling'
    result.value = null
    error.value = null
    traceId.value = null
    failedStep.value = null

    const res = await callPipeline(input)
    if (res.ok) {
      state.value = 'success'
      result.value = res.data
      traceId.value = res.data.traceId
      // POC: 调试用 console, W7+ 接入 trace UI
      // eslint-disable-next-line no-console
      console.log('[pipeline] success', {
        traceId: res.data.traceId,
        sceneTags: res.data.sceneTags,
        compliance: res.data.complianceOk,
      })
    } else {
      state.value = 'failed'
      error.value = res.error
      traceId.value = res.traceId ?? null
      failedStep.value = res.failedStep ?? null
      // eslint-disable-next-line no-console
      console.error('[pipeline] failed', res)
    }
  }

  function reset(): void {
    state.value = 'idle'
    result.value = null
    error.value = null
    traceId.value = null
    failedStep.value = null
  }

  return { state, result, error, traceId, failedStep, start, reset }
}
