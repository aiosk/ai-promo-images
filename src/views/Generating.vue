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
import { usePipeline } from '@/composables/usePipeline'
import ModalShell from '@/components/templates/ModalShell.vue'
import PhaseCard from '@/components/organisms/PhaseCard.vue'
import personasData from '@/mocks/personas.json'
import scenesData from '@/mocks/scenes.json'
import genData from '@/mocks/genPhases.json'
import vocData from '@/mocks/voc.json'
import type { ProPersona, BasePersona, SceneSub } from '@/types/domain'
import type { VocComment } from '@/types/api'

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

// W4 收口: 真实 Pipeline 调用 (并行 UI 动画, 不阻塞流程)
const pipeline = usePipeline()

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

function startPipelineCall() {
  if (!wizard.selectedProduct) return
  const productId = wizard.selectedProduct.id
  const allComments = vocData as VocComment[]
  const comments = allComments.filter((c) => c.productId === productId)
  if (comments.length === 0) {
    // eslint-disable-next-line no-console
    console.warn('[pipeline] 未找到商品评论 mock, 跳过 pipeline 调用', productId)
    return
  }
  // 不 await: pipeline 并行后端进行, UI 动画继续走
  void pipeline.start({
    productId,
    productName: wizard.selectedProduct.name,
    productCategory: wizard.selectedProduct.cat,
    channel: wizard.selectedChannel,
    basePersonas: wizard.selectedBasePersonas,
    proPersonas: wizard.selectedProPersonas,
    scenes: wizard.selectedScenes,
    comments,
  })
}

onMounted(() => {
  if (!wizard.selectedProduct) {
    router.replace('/wizard/input')
    return
  }
  timer = window.setInterval(tick, 800)
  startPipelineCall()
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
      <p class="mb-4 text-10 text-fg-60">{{ taskCount }} 个任务正在并行处理…</p>
      <div class="h-2 w-48 overflow-hidden rounded-full bg-white/[0.06]">
        <div class="h-full w-full rounded-full bg-gradient-shimmer" />
      </div>
      <span class="mt-2 text-9 text-fg-60">100% · 即将跳转任务列表</span>

      <!-- W4 收口: 真实 Pipeline 状态 -->
      <div
        class="mt-5 max-w-sm rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-9"
      >
        <span
          v-if="pipeline.state.value === 'calling'"
          class="text-status-generating"
        >
          ⏳ Pipeline 调用中 · 后台 Agent 链路推进
        </span>
        <span
          v-else-if="pipeline.state.value === 'success'"
          class="text-status-completed"
        >
          ✅ Pipeline 成功 · trace
          <code class="font-mono">{{ pipeline.traceId.value?.slice(0, 8) }}</code>
          · {{ pipeline.result.value?.sceneTags.length }} 场景标签
        </span>
        <span
          v-else-if="pipeline.state.value === 'failed'"
          class="text-status-warning"
        >
          ⚠️ Pipeline{{
            pipeline.failedStep.value ? ' ' + pipeline.failedStep.value : ''
          }}
          失败 ·
          <code class="font-mono text-fg-60">{{ pipeline.error.value }}</code>
        </span>
        <span v-else class="text-fg-40">Pipeline 待启动</span>
      </div>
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

      <!-- Phase 卡片 (抽至 PhaseCard organism, CLAUDE.md M5.2) -->
      <PhaseCard
        :phase="currentPhase"
        :style-config="currentStyle"
        :line-idx="lineIdx"
        :fade="fade"
        :narrative="genData.narrative"
        :attr-tags="genData.attrTags"
        :total-boost="genData.totalBoost"
      />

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
