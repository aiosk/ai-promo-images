<!--
  Generating · 4-Phase 创意生成可视化 (浮窗模式, 不可关闭)
  对应原型: modal === "generating" 部分
  对应 PRD v3 §5.2 / 宪法 A3.8
-->
<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useWizardStore } from '@/stores/wizard'
import { useTasksStore } from '@/stores/tasks'
import ModalShell from '@/components/templates/ModalShell.vue'
import personasData from '@/mocks/personas.json'
import scenesData from '@/mocks/scenes.json'
import genData from '@/mocks/genPhases.json'
import type { ProPersona, BasePersona, SceneSub } from '@/types/domain'

const router = useRouter()
const wizard = useWizardStore()
const tasksStore = useTasksStore()

const phases = genData.phases
const PHASE_STYLE: Record<
  string,
  { ring: string; bgClass: string; borderClass: string; textClass: string }
> = {
  brand: {
    ring: '#6366f1',
    bgClass: 'bg-blue-50/[0.08]',
    borderClass: 'border-blue-50/20',
    textClass: 'text-blue-50',
  },
  voc: {
    ring: '#a78bfa',
    bgClass: 'bg-brand-primary/[0.08]',
    borderClass: 'border-brand-primary/20',
    textClass: 'text-brand-primary',
  },
  scene: {
    ring: '#d4af37',
    bgClass: 'bg-status-high-potential/[0.08]',
    borderClass: 'border-status-high-potential/20',
    textClass: 'text-status-high-potential',
  },
  attr: {
    ring: '#10b981',
    bgClass: 'bg-status-completed/[0.08]',
    borderClass: 'border-status-completed/20',
    textClass: 'text-status-completed',
  },
}

const phaseIdx = ref(0)
const lineIdx = ref(0)
const isFinale = ref(false)
const fade = ref(false)
let timer: number | null = null
let tasksCreated = false

const currentPhase = computed(() => phases[phaseIdx.value] ?? phases[0])
const currentStyle = computed(() => PHASE_STYLE[currentPhase.value.key])
const pct = computed(() =>
  Math.round(((phaseIdx.value * 4 + lineIdx.value + 1) / 16) * 100),
)

const taskCount = computed(
  () =>
    (wizard.selectedBasePersonas.length + wizard.selectedProPersonas.length) *
    wizard.selectedScenes.length,
)

function createTasksOnce() {
  if (tasksCreated) return
  tasksCreated = true
  if (!wizard.selectedProduct) return
  const basePersonas = personasData.base as BasePersona[]
  const proPersonas = personasData.pro as ProPersona[]
  const allScenes = (scenesData as { subs: SceneSub[] }[]).flatMap((g) => g.subs)
  const selPersonas = [
    ...basePersonas.filter((p) => wizard.selectedBasePersonas.includes(p.k)),
    ...proPersonas.filter((p) => wizard.selectedProPersonas.includes(p.k)),
  ]
  const selScenes = allScenes.filter((s) => wizard.selectedScenes.includes(s.k))
  const combos: { persona: string; scene: string }[] = []
  selPersonas.forEach((p) => {
    selScenes.forEach((s) => {
      combos.push({ persona: p.l, scene: s.l })
    })
  })
  tasksStore.createTasks(
    wizard.selectedProduct.name,
    wizard.selectedProduct.thumb,
    combos,
  )
}

function tick() {
  lineIdx.value++
  if (lineIdx.value <= 3) return

  if (phaseIdx.value >= phases.length - 1) {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    // Phase 4 完成 → 创建任务 → finale → 跳 Tasks 列表页
    createTasksOnce()
    fade.value = true
    setTimeout(() => {
      isFinale.value = true
      fade.value = false
    }, 200)
    setTimeout(() => {
      router.push('/tasks')
    }, 2400)
    return
  }

  fade.value = true
  setTimeout(() => {
    phaseIdx.value++
    lineIdx.value = 0
    fade.value = false
  }, 200)
}

onMounted(() => {
  if (!wizard.selectedProduct) {
    router.replace('/wizard/input')
    return
  }
  timer = window.setInterval(tick, 800)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <ModalShell :closable="false" height="short" @close="() => {}">
    <!-- Finale 屏 -->
    <div
      v-if="isFinale"
      class="flex h-full flex-col items-center justify-center transition-all duration-500"
      :class="fade ? 'scale-95 opacity-0' : 'scale-100 opacity-100'"
    >
      <div class="mb-4 animate-pulse text-4xl">✨</div>
      <p class="mb-2 text-20 font-black text-fg-100">创意生成中</p>
      <p class="mb-6 text-10 text-fg-60">{{ taskCount }} 个任务正在并行处理…</p>
      <div class="h-2 w-48 overflow-hidden rounded-full bg-white/[0.06]">
        <div class="h-full w-full rounded-full bg-gradient-shimmer" />
      </div>
      <span class="mt-2 text-9 text-fg-60">100% · 即将跳转任务列表</span>
    </div>

    <template v-else>
      <!-- 顶部 -->
      <div
        class="flex flex-shrink-0 items-center justify-between border-b border-white/5 px-5 py-3"
      >
        <span class="text-12 font-bold text-fg-100">
          {{ wizard.selectedProduct?.name }} · 创意生成中
        </span>
        <span class="text-9 text-fg-60">{{ pct }}%</span>
      </div>

      <!-- Phase 指示器 -->
      <div class="flex flex-shrink-0 items-center justify-center gap-2 py-2">
        <template v-for="(ph, i) in phases" :key="ph.key">
          <div v-if="i > 0" class="h-px w-6 bg-white/[0.06]" />
          <div
            class="h-2 w-2 rounded-full transition-all"
            :style="{
              background:
                i <= phaseIdx ? PHASE_STYLE[ph.key].ring : 'rgba(255,255,255,0.1)',
              transform: i === phaseIdx ? 'scale(1.5)' : 'scale(1)',
            }"
          />
        </template>
      </div>

      <!-- Phase 卡片 -->
      <div class="flex flex-1 items-center justify-center px-6">
        <div
          class="w-full max-w-md transition-all duration-200"
          :class="fade ? 'scale-95 opacity-0' : 'scale-100 opacity-100'"
        >
          <div
            class="rounded-xl border p-5"
            :class="[currentStyle.borderClass, currentStyle.bgClass]"
          >
            <div class="mb-4 flex items-center gap-3">
              <div
                class="flex h-8 w-8 items-center justify-center rounded-lg"
                :style="{ background: currentStyle.ring + '33' }"
              >
                <span class="text-base">{{ currentPhase.icon }}</span>
              </div>
              <span class="text-13 font-bold text-fg-100">
                {{ currentPhase.title }}
              </span>
              <span
                class="ml-auto animate-pulse rounded-full px-2 py-0.5 text-8"
                :class="[currentStyle.bgClass, currentStyle.textClass]"
              >
                进行中
              </span>
            </div>

            <div
              v-if="currentPhase.key === 'attr' && lineIdx >= 2"
              class="mb-4 rounded-lg border-l-2 border-status-completed bg-status-completed/[0.05] px-3 py-2.5 text-9 italic leading-relaxed"
              style="color: #a7f3d0"
            >
              "{{ genData.narrative }}"
            </div>

            <div class="space-y-2.5">
              <div
                v-for="(item, ii) in currentPhase.items"
                :key="ii"
                class="flex items-center gap-3 transition-all duration-500"
                :style="{ opacity: ii > lineIdx ? 0.2 : 1 }"
              >
                <div
                  class="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full"
                  :style="{
                    background:
                      ii < lineIdx
                        ? currentStyle.ring + '40'
                        : ii === lineIdx
                          ? currentStyle.ring + '20'
                          : 'rgba(255,255,255,0.03)',
                    border:
                      ii === lineIdx ? '2px solid ' + currentStyle.ring : 'none',
                  }"
                >
                  <svg
                    v-if="ii < lineIdx"
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    :stroke="currentStyle.ring"
                    stroke-width="4"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <div
                    v-else-if="ii === lineIdx"
                    class="h-2 w-2 animate-pulse rounded-full"
                    :style="{ background: currentStyle.ring }"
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

            <div
              v-if="currentPhase.key === 'attr' && lineIdx >= 3"
              class="mt-3 flex flex-wrap gap-1.5 border-t border-white/[0.04] pt-3"
            >
              <span
                v-for="t in genData.attrTags"
                :key="t.l"
                class="rounded-full bg-status-completed/[0.08] px-2 py-0.5 text-8 text-status-completed"
              >
                {{ t.l }} {{ t.v }}
              </span>
              <span class="ml-auto text-9 font-black text-status-completed">
                综合CTR↑ {{ genData.totalBoost }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex-shrink-0 border-t border-white/5 px-5 py-3">
        <div class="h-1.5 overflow-hidden rounded-full bg-white/[0.04]">
          <div
            class="h-full rounded-full bg-gradient-shimmer transition-all duration-300"
            :style="{ width: pct + '%' }"
          />
        </div>
      </div>
    </template>
  </ModalShell>
</template>
