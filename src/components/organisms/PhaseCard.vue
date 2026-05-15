<!--
  PhaseCard · 4-Phase 单 Phase 卡片
  从 Generating.vue 抽出 (CLAUDE.md M5.2)
  对应原型: Phase 卡片部分 (icon + title + items + attr narrative + attr tags)
-->
<script setup lang="ts">
interface PhaseItem {
  text: string
  meta: string
  boost?: string
}

interface PhaseData {
  key: string
  icon: string
  title: string
  items: PhaseItem[]
}

interface PhaseStyle {
  ring: string
  bgClass: string
  borderClass: string
  textClass: string
}

interface AttrTag {
  l: string
  v: string
}

defineProps<{
  phase: PhaseData
  styleConfig: PhaseStyle
  lineIdx: number
  fade: boolean
  narrative: string
  attrTags: AttrTag[]
  totalBoost: string
}>()
</script>

<template>
  <div class="flex flex-1 items-center justify-center px-6">
    <div
      class="w-full max-w-md transition-all duration-200"
      :class="fade ? 'scale-95 opacity-0' : 'scale-100 opacity-100'"
    >
      <div
        class="rounded-xl border p-5"
        :class="[styleConfig.borderClass, styleConfig.bgClass]"
      >
        <!-- Header: icon + title + 进行中 chip -->
        <div class="mb-4 flex items-center gap-3">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-lg"
            :style="{ background: styleConfig.ring + '33' }"
          >
            <span class="text-base">{{ phase.icon }}</span>
          </div>
          <span class="text-13 font-bold text-fg-100">{{ phase.title }}</span>
          <span
            class="ml-auto animate-pulse rounded-full px-2 py-0.5 text-8"
            :class="[styleConfig.bgClass, styleConfig.textClass]"
          >
            进行中
          </span>
        </div>

        <!-- attr narrative (Phase 4 line>=2) -->
        <div
          v-if="phase.key === 'attr' && lineIdx >= 2"
          class="mb-4 rounded-lg border-l-2 border-status-completed bg-status-completed/[0.05] px-3 py-2.5 text-9 italic leading-relaxed"
          style="color: #a7f3d0"
        >
          "{{ narrative }}"
        </div>

        <!-- items 列表 -->
        <div class="space-y-2.5">
          <div
            v-for="(item, ii) in phase.items"
            :key="ii"
            class="flex items-center gap-3 transition-all duration-500"
            :style="{ opacity: ii > lineIdx ? 0.2 : 1 }"
          >
            <div
              class="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full"
              :style="{
                background:
                  ii < lineIdx
                    ? styleConfig.ring + '40'
                    : ii === lineIdx
                      ? styleConfig.ring + '20'
                      : 'rgba(255,255,255,0.03)',
                border:
                  ii === lineIdx ? '2px solid ' + styleConfig.ring : 'none',
              }"
            >
              <svg
                v-if="ii < lineIdx"
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                :stroke="styleConfig.ring"
                stroke-width="4"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <div
                v-else-if="ii === lineIdx"
                class="h-2 w-2 animate-pulse rounded-full"
                :style="{ background: styleConfig.ring }"
              />
            </div>
            <div class="flex-1">
              <p
                class="text-10 font-semibold"
                :class="ii <= lineIdx ? 'text-fg-100' : 'text-fg-40'"
              >
                {{ item.text }}
              </p>
              <p
                class="text-8"
                :class="ii <= lineIdx ? 'text-fg-60' : 'text-fg-20'"
              >
                {{ item.meta }}
              </p>
            </div>
            <span
              v-if="item.boost && ii <= lineIdx"
              class="rounded bg-status-completed/[0.1] px-2 py-0.5 text-10 font-black text-status-completed"
            >
              {{ item.boost }}
            </span>
          </div>
        </div>

        <!-- attr 收尾标签 (Phase 4 line>=3) -->
        <div
          v-if="phase.key === 'attr' && lineIdx >= 3"
          class="mt-3 flex flex-wrap gap-1.5 border-t border-white/[0.04] pt-3"
        >
          <span
            v-for="t in attrTags"
            :key="t.l"
            class="rounded-full bg-status-completed/[0.08] px-2 py-0.5 text-8 text-status-completed"
          >
            {{ t.l }} {{ t.v }}
          </span>
          <span class="ml-auto text-9 font-black text-status-completed">
            综合CTR↑ {{ totalBoost }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
