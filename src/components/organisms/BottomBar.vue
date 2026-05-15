<!--
  BottomBar · 三步向导底部预估栏
  对应原型: const BottomBar = ({...}) (line 30-48)
  通用: Step 1/2/3 都用
-->
<script setup lang="ts">
import { computed, ref } from 'vue'

interface Combo {
  persona: string
  scene: string
  ctr: string
  roi: number
}

const props = withDefaults(
  defineProps<{
    personas: { l: string; k?: string }[]
    scenes: { l: string; k?: string }[]
    backLabel?: string
    ctaLabel: string
    ctaVariant?: 'cta' | 'gen'
    disabled?: boolean
  }>(),
  { ctaVariant: 'cta', disabled: false },
)

const emit = defineEmits<{
  back: []
  cta: []
}>()

const expanded = ref(false)

const combos = computed<Combo[]>(() => {
  const list: Combo[] = []
  props.personas.forEach((p, pi) => {
    props.scenes.forEach((s, si) => {
      const seed = (pi + 1) * 7 + (si + 1) * 13
      const roi = parseFloat(((seed % 20) / 10 + 0.5).toFixed(1))
      list.push({
        persona: p.l,
        scene: s.l,
        ctr: `+${roi.toFixed(1)}%`,
        roi,
      })
    })
  })
  return list
})

const total = computed(() => combos.value.length)
const totalCred = computed(() => (total.value * 2.5).toFixed(1))
const maxRoi = computed(() => Math.max(...combos.value.map((c) => c.roi), 1))

function roiColor(roi: number) {
  if (roi >= 1.5) return '#10b981'
  if (roi >= 1.0) return '#d4af37'
  return '#8890a8'
}
</script>

<template>
  <div
    class="flex-shrink-0 border-t border-white/[0.06]"
    style="background: rgba(10, 12, 26, 0.97)"
  >
    <!-- 展开后的组合预估网格 -->
    <div
      v-if="expanded && total > 0"
      class="border-b border-white/[0.04] px-4 pb-2 pt-3"
      style="max-height: 200px; overflow-y: auto"
    >
      <div
        class="grid gap-1.5"
        :style="{
          gridTemplateColumns: `repeat(${Math.min(total, 3)}, 1fr)`,
        }"
      >
        <div
          v-for="(c, i) in combos"
          :key="i"
          class="rounded-xl p-2"
          :style="{
            background:
              c.roi >= 1.5 ? 'rgba(16,185,129,0.06)' : 'rgba(255,255,255,0.015)',
            border:
              '1px solid ' +
              (c.roi >= 1.5 ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.04)'),
          }"
        >
          <div class="mb-1 flex items-center gap-1">
            <span class="truncate text-8 font-bold text-fg-100">
              {{ c.persona }}
            </span>
            <span class="text-7 text-fg-40">×</span>
            <span class="truncate text-8 text-fg-80">{{ c.scene }}</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.04]">
              <div
                class="h-full rounded-full"
                :style="{
                  width: (c.roi / maxRoi) * 100 + '%',
                  background: roiColor(c.roi),
                }"
              />
            </div>
            <span
              class="text-9 font-black"
              :style="{ color: roiColor(c.roi) }"
            >
              {{ c.ctr }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 主行 -->
    <div class="flex items-center justify-between px-4 py-2">
      <!-- 左: 返回 -->
      <div class="w-28">
        <button
          v-if="backLabel"
          class="flex items-center gap-1 text-10 text-fg-60 hover:text-fg-100"
          @click="emit('back')"
        >
          ← {{ backLabel }}
        </button>
      </div>

      <!-- 中: 组合预估开关 -->
      <button
        class="flex items-center gap-2 rounded-xl border border-white/[0.04] bg-white/[0.02] px-3 py-1.5 transition-transform hover:scale-105 disabled:hover:scale-100"
        :disabled="total === 0"
        @click="total > 0 && (expanded = !expanded)"
      >
        <template v-if="total > 0">
          <span class="text-9 font-black text-fg-100">{{ total }}</span>
          <span class="text-8 text-fg-40">组</span>
          <span class="text-9 font-black text-status-high-potential">
            🪙 {{ totalCred }}
          </span>
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#8890a8"
            stroke-width="2"
            class="transition-transform"
            :class="{ 'rotate-180': expanded }"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </template>
        <span v-else class="text-8 text-fg-40">选择人群和场景</span>
      </button>

      <!-- 右: CTA -->
      <button
        :disabled="disabled"
        class="rounded-xl px-5 py-2 text-10 font-bold text-white shadow-cta transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-20 disabled:hover:scale-100"
        :class="ctaVariant === 'gen' ? 'bg-gradient-gen' : 'bg-gradient-cta'"
        @click="emit('cta')"
      >
        {{ ctaLabel }}
      </button>
    </div>
  </div>
</template>
