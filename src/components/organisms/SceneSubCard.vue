<!--
  SceneSubCard · 场景子卡 (含 4 标签 + 3 视觉 + extra)
  对应原型: grp.subs.map(sub => ...)
  对应 DESIGN.md §4.3
-->
<script setup lang="ts">
import Check from '@/components/atoms/Check.vue'
import type { SceneSub } from '@/types/domain'

const props = defineProps<{
  scene: SceneSub
  checked: boolean
  expanded: boolean
}>()

const emit = defineEmits<{
  toggle: []
  'toggle-expand': []
}>()

const TAG_LABELS = { func: '功能', time: '时间', space: '空间', social: '社交' } as const
const VISUAL_LABELS = { style: '风格', color: '色彩', elements: '元素' } as const
</script>

<template>
  <div
    class="rounded-xl border bg-white/[0.015] transition-colors"
    :class="
      checked
        ? 'border-status-high-potential/40 bg-status-high-potential/[0.03]'
        : 'border-white/[0.04]'
    "
  >
    <!-- 顶部行 -->
    <div
      class="flex cursor-pointer items-center gap-2.5 px-3 py-2.5"
      @click="emit('toggle-expand')"
    >
      <div @click.stop="emit('toggle')">
        <Check :checked="checked" color="gold" />
      </div>
      <span class="flex-1 text-10 font-semibold text-fg-100">{{ scene.l }}</span>
      <span class="text-10 font-black text-status-high-potential">
        {{ scene.pct }}%
      </span>
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#555d78"
        stroke-width="2"
        class="transition-transform duration-200"
        :class="{ 'rotate-180': expanded }"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </div>

    <!-- 展开内容 -->
    <div
      v-if="expanded"
      class="space-y-2 border-t border-white/[0.03] px-3 pb-3"
    >
      <!-- 场景标签 4 维 -->
      <div class="pt-2">
        <p class="mb-1 text-8 font-bold text-status-high-potential">
          场景标签
          <span class="text-7 normal-case font-normal text-fg-40">
            (POC 阶段静态展示, W7+ 支持编辑)
          </span>
        </p>
        <div class="grid grid-cols-2 gap-1">
          <div
            v-for="(v, k) in scene.detail.tags"
            :key="k"
            class="flex items-start gap-1 rounded-lg bg-white/[0.02] px-2 py-1.5"
          >
            <span class="mt-0.5 text-7 font-bold text-status-high-potential">
              {{ TAG_LABELS[k] }}:
            </span>
            <span class="text-8 text-fg-80">{{ v }}</span>
          </div>
        </div>
      </div>

      <!-- 视觉 3 维 -->
      <div>
        <p class="mb-1 text-8 font-bold text-brand-primary">视觉</p>
        <div class="grid grid-cols-3 gap-1">
          <div
            v-for="(v, k) in scene.detail.visual"
            :key="k"
            class="rounded-lg bg-white/[0.02] px-2 py-1.5"
          >
            <span class="mb-0.5 block text-7 font-bold text-brand-primary">
              {{ VISUAL_LABELS[k] }}
            </span>
            <span class="text-8 text-fg-80">{{ v }}</span>
          </div>
        </div>
      </div>

      <!-- 其他 -->
      <div>
        <p class="mb-1 text-8 font-bold text-fg-60">其他</p>
        <p class="rounded-lg bg-white/[0.02] px-2.5 py-1.5 text-8 text-fg-80">
          {{ scene.detail.extra }}
        </p>
      </div>
    </div>
  </div>
</template>
