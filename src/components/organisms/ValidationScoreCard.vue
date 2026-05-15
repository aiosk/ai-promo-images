<!--
  ValidationScoreCard · AI 创意验证·Tab1 高点击评分
  对应 PRD §5.5 / 宪法 B4.7
-->
<script setup lang="ts">
import type { A8Output } from '@/types/api'

defineProps<{
  result: A8Output | null
  loading: boolean
  error: string | null
}>()

const DIM_COLORS = ['#a78bfa', '#d4af37', '#6366f1', '#10b981', '#f59e0b']

function dimColor(idx: number): string {
  return DIM_COLORS[idx % DIM_COLORS.length] ?? '#a78bfa'
}
</script>

<template>
  <!-- Loading -->
  <div
    v-if="loading"
    class="flex h-full flex-col items-center justify-center gap-3 py-12"
  >
    <div
      class="h-8 w-8 animate-spin rounded-full border-2 border-status-completed border-t-transparent"
    />
    <p class="text-10 text-fg-60">AI 创意验证中…</p>
    <p class="text-8 text-fg-40">A8 评分 Agent 正在分析 5 维指标</p>
  </div>

  <!-- Error -->
  <div
    v-else-if="error"
    class="flex h-full flex-col items-center justify-center gap-3 py-12"
  >
    <div class="text-4xl">⚠️</div>
    <p class="text-10 text-status-warning">{{ error }}</p>
  </div>

  <!-- Result -->
  <div v-else-if="result" class="w-full space-y-3">
    <!-- 综合分 -->
    <div
      class="rounded-xl border border-status-completed/12 bg-status-completed/[0.06] p-4 text-center"
    >
      <p class="text-28 font-black text-status-completed">
        {{ result.overallScore }}
      </p>
      <p class="text-9 text-fg-60">综合高点击得分</p>
    </div>

    <!-- 5 维分项 -->
    <div class="space-y-1.5">
      <div
        v-for="(dim, i) in result.dimensions"
        :key="dim.l"
        class="flex items-center gap-2 rounded-lg bg-white/[0.02] px-3 py-1.5"
      >
        <span class="flex-1 text-8 text-fg-60">{{ dim.l }}</span>
        <div class="h-1.5 w-14 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            class="h-full rounded-full"
            :style="{ width: dim.v + '%', background: dimColor(i) }"
          />
        </div>
        <span
          class="w-6 text-right text-9 font-black"
          :style="{ color: dimColor(i) }"
        >
          {{ dim.v }}
        </span>
      </div>
    </div>

    <!-- 预测 CTR -->
    <div
      class="rounded-xl border border-status-completed/8 bg-status-completed/[0.04] p-3"
    >
      <div class="mb-1 flex items-baseline justify-between">
        <span class="text-8 text-fg-60">预测 CTR</span>
        <span class="text-16 font-black text-status-completed">
          {{ result.predictedCtr.toFixed(1) }}%
        </span>
      </div>
      <div class="flex items-baseline justify-between">
        <span class="text-8 text-fg-40">
          品类均值 {{ result.categoryAvg.toFixed(1) }}%
        </span>
        <span class="text-9 font-bold text-status-completed">
          {{ result.ctrLiftText }}
        </span>
      </div>
    </div>

    <!-- 归因策略匹配 -->
    <div>
      <p class="mb-1.5 text-8 font-bold text-fg-60">归因策略匹配度</p>
      <div class="flex flex-wrap gap-1">
        <span
          v-for="t in result.attrTags"
          :key="t.l"
          class="rounded-full bg-status-completed/[0.08] px-1.5 py-0.5 text-7 text-status-completed"
        >
          {{ t.l }} {{ t.v }}
        </span>
      </div>
    </div>

    <!-- AI 优化建议 -->
    <div class="rounded-xl bg-white/[0.02] p-3">
      <p class="mb-1.5 text-8 font-bold text-status-high-potential">
        AI 优化建议
      </p>
      <p
        v-for="(s, i) in result.suggestions"
        :key="i"
        class="mb-0.5 text-8 text-fg-80"
      >
        · {{ s }}
      </p>
    </div>
  </div>

  <!-- 初始 idle -->
  <div v-else class="flex h-full items-center justify-center text-9 text-fg-40">
    点击 "🔬 AI 创意验证" 开始评估
  </div>
</template>
