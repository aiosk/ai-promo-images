<!--
  StepBar · 三步向导步骤指示器
  对应原型: const StepBar = ({ current, goModal }) => <div ...>
  对应 DESIGN.md §4.2
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { WizardStep } from '@/types/domain'

const STEPS: { key: WizardStep; label: string }[] = [
  { key: 'input', label: '商品信息' },
  { key: 'persona', label: '人群洞察' },
  { key: 'scene', label: '场景洞察' },
]

const props = defineProps<{
  current: WizardStep
}>()

const emit = defineEmits<{
  navigate: [step: WizardStep]
}>()

const currentIdx = computed(() => STEPS.findIndex((s) => s.key === props.current))

function classFor(stepIdx: number) {
  const done = stepIdx < currentIdx.value
  const active = stepIdx === currentIdx.value
  return { done, active, clickable: done }
}

function handleClick(step: WizardStep, stepIdx: number) {
  if (stepIdx < currentIdx.value) emit('navigate', step)
}
</script>

<template>
  <div
    class="flex flex-shrink-0 items-center justify-center gap-1 border-b border-white/5 px-4 py-2.5"
  >
    <template v-for="(step, i) in STEPS" :key="step.key">
      <!-- 连接线 -->
      <div
        v-if="i > 0"
        class="mx-1 h-px w-8"
        :class="classFor(i).done || classFor(i).active ? 'bg-brand-primary' : 'bg-white/[0.06]'"
      />
      <!-- 步骤按钮 -->
      <button
        :disabled="!classFor(i).clickable"
        class="flex items-center gap-1.5 rounded-full border px-3 py-1.5 transition-transform"
        :class="[
          classFor(i).active
            ? 'border-purple-30 bg-purple-40'
            : classFor(i).done
              ? 'cursor-pointer border-purple-30/40 bg-purple-40/40 hover:scale-105'
              : 'border-white/5 bg-white/[0.02]',
        ]"
        @click="handleClick(step.key, i)"
      >
        <!-- 序号或对勾 -->
        <svg
          v-if="classFor(i).done"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#a78bfa"
          stroke-width="3"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span
          v-else
          class="flex h-4 w-4 items-center justify-center rounded-full text-8 font-black"
          :class="
            classFor(i).active
              ? 'bg-brand-primary text-white'
              : 'bg-white/[0.06] text-fg-40'
          "
        >
          {{ i + 1 }}
        </span>
        <!-- 标签 -->
        <span
          class="text-10 font-semibold"
          :class="
            classFor(i).active
              ? 'text-fg-100'
              : classFor(i).done
                ? 'text-brand-primary'
                : 'text-fg-40'
          "
        >
          {{ step.label }}
        </span>
      </button>
    </template>
  </div>
</template>
