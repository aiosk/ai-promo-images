<!--
  StepScene · 三步向导 Step 3: 场景洞察 (浮窗模式)
-->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useWizardStore } from '@/stores/wizard'
import { useInsightScene } from '@/composables/useInsightScene'
import ModalShell from '@/components/templates/ModalShell.vue'
import StepBar from '@/components/molecules/StepBar.vue'
import BottomBar from '@/components/organisms/BottomBar.vue'
import SceneSubCard from '@/components/organisms/SceneSubCard.vue'
import scenesData from '@/mocks/scenes.json'
import personasData from '@/mocks/personas.json'
import type { SceneGroup, WizardStep, ProPersona, BasePersona } from '@/types/domain'

const router = useRouter()
const wizard = useWizardStore()

const sceneGroups = scenesData as SceneGroup[]
const basePersonas = personasData.base as BasePersona[]
const proPersonas = personasData.pro as ProPersona[]

const expandedKey = ref<string | null>('s1')

// W7+ AI 创意洞察·场景 (B4.2)
const insight = useInsightScene()
const insightText = ref('')

// 合并 default groups + custom AI 探索 group
const allSceneGroups = computed<SceneGroup[]>(() => {
  if (wizard.customScenes.length === 0) return sceneGroups
  return [
    ...sceneGroups,
    {
      key: '__ai_explore',
      title: '✨ AI 探索场景',
      subs: wizard.customScenes,
    },
  ]
})

async function handleSubmitInsight(): Promise<void> {
  const desc = insightText.value.trim()
  if (!desc || !wizard.selectedProduct) return
  const scene = await insight.generate({
    productName: wizard.selectedProduct.name,
    productCategory: wizard.selectedProduct.cat,
    description: desc,
  })
  if (scene) {
    wizard.addCustomScene(scene)
    expandedKey.value = scene.k
    insightText.value = ''
  }
}

onMounted(() => {
  if (!wizard.selectedProduct) router.replace('/wizard/input')
})

const selPersonas = computed(() => {
  const result: { l: string; k?: string }[] = []
  basePersonas.forEach((bp) => {
    if (wizard.selectedBasePersonas.includes(bp.k)) result.push({ l: bp.l, k: bp.k })
  })
  proPersonas.forEach((p) => {
    if (wizard.selectedProPersonas.includes(p.k)) result.push({ l: p.l, k: p.k })
  })
  return result
})
const selScenes = computed(() =>
  allSceneGroups.value
    .flatMap((g) => g.subs)
    .filter((s) => wizard.selectedScenes.includes(s.k)),
)

const totalCombos = computed(() => selPersonas.value.length * selScenes.value.length)

function close() {
  router.push('/')
}

function back() {
  router.push('/wizard/persona')
}

function startGenerate() {
  if (!wizard.canGenerate) return
  router.push('/generating')
}

function navigateStep(step: WizardStep) {
  router.push(`/wizard/${step}`)
}

function toggleExpand(k: string) {
  expandedKey.value = expandedKey.value === k ? null : k
}
</script>

<template>
  <ModalShell @close="close">
    <StepBar current="scene" @navigate="navigateStep" />

    <div class="min-h-0 flex-1 overflow-y-auto px-5 py-3">
      <p class="mb-3 text-13 font-black text-fg-100">推荐使用场景</p>

      <div class="space-y-4">
        <div v-for="grp in allSceneGroups" :key="grp.key">
          <div class="mb-2 flex items-center gap-2 pl-1">
            <div
              class="h-5 w-1 rounded-full"
              :class="grp.key === '__ai_explore' ? 'bg-brand-primary' : 'bg-status-high-potential'"
            />
            <span
              class="text-11 font-bold"
              :class="grp.key === '__ai_explore' ? 'text-brand-primary' : 'text-status-high-potential'"
            >
              {{ grp.title }}
            </span>
          </div>
          <div class="space-y-1 pl-3">
            <SceneSubCard
              v-for="sub in grp.subs"
              :key="sub.k"
              :scene="sub"
              :checked="wizard.selectedScenes.includes(sub.k)"
              :expanded="expandedKey === sub.k"
              @toggle="wizard.toggleScene(sub.k)"
              @toggle-expand="toggleExpand(sub.k)"
            />
          </div>
        </div>
      </div>

      <!-- AI 创意洞察 · 场景 (W7+ B4.2, 已接入 A7 Agent) -->
      <div
        class="mt-3 rounded-xl border-2 border-dashed border-status-high-potential/30 bg-status-high-potential/[0.02] p-3"
      >
        <p class="mb-2 text-9 font-bold text-status-high-potential">
          💡 你想探索的场景
        </p>
        <div class="flex gap-2">
          <textarea
            v-model="insightText"
            :disabled="insight.state.value === 'calling'"
            placeholder="描述你想探索的场景, AI 会生成场景标签和视觉标签&#10;例: 露营场景下的急救补妆, 户外自然光"
            rows="2"
            class="flex-1 resize-none rounded-lg border border-white/[0.07] bg-white/[0.02] px-2 py-1.5 text-9 text-fg-100 placeholder:text-fg-40 focus:border-status-high-potential focus:outline-none disabled:opacity-50"
          />
          <button
            class="self-end rounded-lg bg-gradient-gen px-3 py-1.5 text-9 font-bold text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:scale-100"
            :disabled="
              !insightText.trim() ||
              insight.state.value === 'calling' ||
              !wizard.selectedProduct
            "
            @click="handleSubmitInsight"
          >
            {{ insight.state.value === 'calling' ? '⟳ 生成中…' : '提交' }}
          </button>
        </div>
        <p
          v-if="insight.state.value === 'failed'"
          class="mt-1.5 text-8 text-status-warning"
        >
          ⚠️ {{ insight.error.value }}
          <span v-if="insight.traceId.value" class="text-fg-40">
            (trace {{ insight.traceId.value.slice(0, 8) }})
          </span>
        </p>
        <p
          v-else-if="insight.state.value === 'success'"
          class="mt-1.5 text-8 text-status-completed"
        >
          ✅ 已生成新场景 · trace
          {{ insight.traceId.value?.slice(0, 8) }}
        </p>
        <p v-else class="mt-1.5 text-7 text-fg-40">
          提交后 AI 会生成新场景 (4 维标签 + 3 维视觉 + extra)
        </p>
      </div>
    </div>

    <BottomBar
      :personas="selPersonas"
      :scenes="selScenes"
      back-label="人群洞察"
      :cta-label="`确认生成 ${totalCombos} 个任务 →`"
      cta-variant="gen"
      :disabled="!wizard.canGenerate"
      @back="back"
      @cta="startGenerate"
    />
  </ModalShell>
</template>
