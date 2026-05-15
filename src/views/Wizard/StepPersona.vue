<!--
  StepPersona · 三步向导 Step 2: 人群洞察 (浮窗模式)
-->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useWizardStore } from '@/stores/wizard'
import { useInsightPersona } from '@/composables/useInsightPersona'
import ModalShell from '@/components/templates/ModalShell.vue'
import StepBar from '@/components/molecules/StepBar.vue'
import BottomBar from '@/components/organisms/BottomBar.vue'
import PersonaBaseCard from '@/components/molecules/PersonaBaseCard.vue'
import PersonaProCard from '@/components/organisms/PersonaProCard.vue'
import personasData from '@/mocks/personas.json'
import scenesData from '@/mocks/scenes.json'
import type { BasePersona, ProPersona, WizardStep, SceneSub } from '@/types/domain'

const router = useRouter()
const wizard = useWizardStore()

const basePersonas = personasData.base as BasePersona[]
const proPersonas = personasData.pro as ProPersona[]
const allScenes = (scenesData as { subs: SceneSub[] }[]).flatMap((g) => g.subs)

const expandedKey = ref<string | null>('urban_f')

// W7+ AI 创意洞察·人群 (B4.1)
const insight = useInsightPersona()
const insightText = ref('')

// 合并 custom (AI 生成) + 默认 Mock, custom 在前
const allProPersonas = computed<ProPersona[]>(() => [
  ...wizard.customPersonas,
  ...proPersonas,
])

async function handleSubmitInsight(): Promise<void> {
  const desc = insightText.value.trim()
  if (!desc || !wizard.selectedProduct) return
  const persona = await insight.generate({
    productName: wizard.selectedProduct.name,
    productCategory: wizard.selectedProduct.cat,
    description: desc,
  })
  if (persona) {
    wizard.addCustomPersona(persona)
    expandedKey.value = persona.k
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
  allScenes.filter((s) => wizard.selectedScenes.includes(s.k)),
)

function close() {
  router.push('/')
}

function back() {
  router.push('/wizard/input')
}

function next() {
  if (!wizard.canProceedToScene) return
  router.push('/wizard/scene')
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
    <StepBar current="persona" @navigate="navigateStep" />

    <div class="min-h-0 flex-1 overflow-y-auto px-5 py-3">
      <p class="mb-3 text-13 font-black text-fg-100">核心人群细分</p>

      <!-- 基础人群 -->
      <div class="mb-4">
        <div class="mb-2 flex items-center gap-2">
          <div class="h-4 w-1 rounded-full bg-fg-60" />
          <span class="text-10 font-bold text-fg-60">基础人群</span>
          <span class="rounded bg-white/[0.03] px-1.5 py-0.5 text-7 text-fg-40">
            八大人群标签
          </span>
        </div>
        <div class="grid grid-cols-4 gap-1.5">
          <PersonaBaseCard
            v-for="bp in basePersonas"
            :key="bp.k"
            :label="bp.l"
            :checked="wizard.selectedBasePersonas.includes(bp.k)"
            @toggle="wizard.toggleBasePersona(bp.k)"
          />
        </div>
      </div>

      <!-- TA细分人群 -->
      <div class="mb-3">
        <div class="mb-2 flex items-center gap-2">
          <div class="h-4 w-1 rounded-full bg-brand-primary" />
          <span class="text-10 font-bold text-brand-primary">TA细分人群</span>
          <span
            class="rounded bg-purple-40 px-1.5 py-0.5 text-7 text-brand-primary"
          >
            PRO 🔒
          </span>
        </div>
        <div class="space-y-1.5">
          <PersonaProCard
            v-for="p in allProPersonas"
            :key="p.k"
            :persona="p"
            :checked="wizard.selectedProPersonas.includes(p.k)"
            :expanded="expandedKey === p.k"
            @toggle="wizard.toggleProPersona(p.k)"
            @toggle-expand="toggleExpand(p.k)"
          />
        </div>
      </div>

      <!-- AI 创意洞察 · 人群 (W7+ B4.1, 已接入 A6 Agent) -->
      <div
        class="rounded-xl border-2 border-dashed border-purple-30 bg-purple-40 p-3"
      >
        <p class="mb-2 text-9 font-bold text-brand-primary">💡 人群创意洞察</p>
        <div class="flex gap-2">
          <textarea
            v-model="insightText"
            :disabled="insight.state.value === 'calling'"
            placeholder="描述你想探索的人群洞察…&#10;例: 35+ 关注抗老的高消费女性"
            rows="2"
            class="flex-1 resize-none rounded-lg border border-white/[0.07] bg-white/[0.02] px-2 py-1.5 text-9 text-fg-100 placeholder:text-fg-40 focus:border-purple-30 focus:outline-none disabled:opacity-50"
          />
          <button
            class="self-end rounded-lg bg-gradient-cta px-3 py-1.5 text-9 font-bold text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:scale-100"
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
          ✅ 已生成新人群 · trace
          {{ insight.traceId.value?.slice(0, 8) }}
        </p>
        <p v-else class="mt-1.5 text-7 text-fg-40">
          提交后 AI 会生成新的 TA 细分人群 (画像 6 维 + 心智策略 5 维)
        </p>
      </div>
    </div>

    <BottomBar
      :personas="selPersonas"
      :scenes="selScenes"
      back-label="商品信息"
      cta-label="下一步 · 场景洞察 →"
      :disabled="!wizard.canProceedToScene"
      @back="back"
      @cta="next"
    />
  </ModalShell>
</template>
