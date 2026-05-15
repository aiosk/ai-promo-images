<!--
  PersonaProCard · TA 细分人群卡片 (含画像+心智策略双表)
  对应原型: personas.map(p => <div ...>)
  对应 DESIGN.md §4.3
-->
<script setup lang="ts">
import Check from '@/components/atoms/Check.vue'
import Tag from '@/components/atoms/Tag.vue'
import type { ProPersona } from '@/types/domain'

const props = defineProps<{
  persona: ProPersona
  checked: boolean
  expanded: boolean
}>()

const emit = defineEmits<{
  toggle: []
  'toggle-expand': []
}>()
</script>

<template>
  <div
    class="rounded-xl border bg-white/[0.015] transition-colors"
    :class="checked ? 'border-purple-30/60' : 'border-white/[0.04]'"
  >
    <!-- 顶部行 -->
    <div
      class="flex cursor-pointer items-center gap-2.5 px-3 py-2.5"
      @click="emit('toggle-expand')"
    >
      <div @click.stop="emit('toggle')">
        <Check :checked="checked" />
      </div>

      <div class="flex flex-1 items-center gap-1.5">
        <span class="text-11 font-bold text-fg-100">{{ persona.l }}</span>
        <Tag v-if="persona.ai" color="ai">✨AI生成</Tag>
        <Tag v-if="persona.highPotential" color="gold">🔥高潜</Tag>
      </div>

      <!-- 占比条 -->
      <div class="flex items-center gap-1.5">
        <div class="h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            class="h-full rounded-full"
            :class="
              persona.ai
                ? 'bg-brand-primary'
                : persona.highPotential
                  ? 'bg-status-high-potential'
                  : 'bg-brand-primary'
            "
            :style="{ width: persona.share + '%' }"
          />
        </div>
        <span class="w-7 text-right text-10 font-black text-brand-primary">
          {{ persona.share }}%
        </span>
      </div>

      <!-- 展开箭头 -->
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
      <!-- 基本属性 6维 -->
      <div class="pt-2">
        <p class="mb-1.5 text-8 font-bold uppercase text-brand-primary">
          基本属性
          <span class="text-7 normal-case font-normal text-fg-40">
            (POC 阶段静态展示, W7+ 支持编辑)
          </span>
        </p>
        <div class="grid grid-cols-3 gap-x-3 gap-y-1">
          <div
            v-for="item in persona.profile"
            :key="item.l"
            class="flex items-center gap-1"
          >
            <span class="text-8 font-bold text-fg-40">{{ item.l }}</span>
            <span class="text-9 text-fg-80">{{ item.v }}</span>
          </div>
        </div>
      </div>

      <!-- 心智&素材策略 5行表 -->
      <div>
        <p class="mb-1.5 text-8 font-bold uppercase text-brand-primary">
          心智&素材策略
        </p>
        <div class="overflow-hidden rounded-lg border border-white/[0.03]">
          <!-- 表头 -->
          <div
            class="grid bg-white/[0.02] px-2 py-1 text-7 font-bold uppercase text-fg-40"
            style="grid-template-columns: 55px 1fr 1fr"
          >
            <span>维度</span>
            <span>洞察</span>
            <span>素材</span>
          </div>
          <!-- 表行 -->
          <div
            v-for="(s, si) in persona.strategy"
            :key="s.l"
            class="grid border-t border-white/[0.02] px-2 py-1.5"
            :class="si % 2 ? 'bg-white/[0.008]' : ''"
            style="grid-template-columns: 55px 1fr 1fr"
          >
            <span class="text-8 font-bold text-fg-60">{{ s.l }}</span>
            <span class="text-8 text-fg-80">{{ s.v }}</span>
            <span class="text-8 text-status-completed">{{ s.mat }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
