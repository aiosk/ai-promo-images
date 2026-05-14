<!--
  StepScene · 三步向导 Step 3: 场景洞察 (浮窗模式)
-->
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useWizardStore } from '@/stores/wizard'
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
  sceneGroups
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
        <div v-for="grp in sceneGroups" :key="grp.key">
          <div class="mb-2 flex items-center gap-2 pl-1">
            <div class="h-5 w-1 rounded-full bg-status-high-potential" />
            <span class="text-11 font-bold text-status-high-potential">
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

      <div
        class="mt-3 rounded-xl border-2 border-dashed border-status-high-potential/30 bg-status-high-potential/[0.02] p-3"
      >
        <p class="mb-1.5 text-9 font-bold text-status-high-potential">
          💡 你想探索的场景
        </p>
        <p class="text-8 text-fg-40">
          POC W7+ 实现: 描述你想探索的场景, AI 会生成场景标签和视觉标签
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
