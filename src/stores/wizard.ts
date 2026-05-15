import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Product, WizardStep, ProPersona, SceneSub } from '@/types/domain'

const STORAGE_KEY = 'wizard-state-v1'

interface PersistedState {
  selectedProduct: Product | null
  selectedChannel: string
  selectedBasePersonas: string[]
  selectedProPersonas: string[]
  selectedScenes: string[]
  customPersonas: ProPersona[]
  customScenes: SceneSub[]
}

function loadPersisted(): Partial<PersistedState> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as PersistedState) : {}
  } catch {
    return {}
  }
}

/**
 * Wizard 状态 Store
 * 跨 StepInput → StepPersona → StepScene → Generating → Results 共享状态
 * sessionStorage 持久化(POC 阶段简化方案, 生产环境用 Pinia 持久化插件)
 * 对应 PRD v3 §5.1-5.3
 */
export const useWizardStore = defineStore('wizard', () => {
  const initial = loadPersisted()

  // Step 1: 商品 + 渠道
  const selectedProduct = ref<Product | null>(initial.selectedProduct ?? null)
  const selectedChannel = ref<string>(initial.selectedChannel ?? 'ztc')

  // Step 2: 人群 (基础+TA细分)
  const selectedBasePersonas = ref<string[]>(
    initial.selectedBasePersonas ?? ['bp2'],
  )
  const selectedProPersonas = ref<string[]>(
    initial.selectedProPersonas ?? ['urban_f'],
  )

  // Step 3: 场景
  const selectedScenes = ref<string[]>(initial.selectedScenes ?? ['s1'])

  // W7+ AI 创意洞察生成的自定义人群 (B4.1)
  const customPersonas = ref<ProPersona[]>(initial.customPersonas ?? [])

  // W7+ AI 创意洞察生成的自定义场景 (B4.2)
  const customScenes = ref<SceneSub[]>(initial.customScenes ?? [])

  // 持久化: watch 所有状态变化 → sessionStorage
  watch(
    [
      selectedProduct,
      selectedChannel,
      selectedBasePersonas,
      selectedProPersonas,
      selectedScenes,
      customPersonas,
      customScenes,
    ],
    () => {
      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            selectedProduct: selectedProduct.value,
            selectedChannel: selectedChannel.value,
            selectedBasePersonas: selectedBasePersonas.value,
            selectedProPersonas: selectedProPersonas.value,
            selectedScenes: selectedScenes.value,
            customPersonas: customPersonas.value,
            customScenes: customScenes.value,
          }),
        )
      } catch {
        // sessionStorage 不可用时静默失败 (隐私模式等)
      }
    },
    { deep: true },
  )

  // 衍生:当前步骤可用性
  const canProceedToPersona = computed(() => selectedProduct.value !== null)
  const canProceedToScene = computed(
    () =>
      selectedBasePersonas.value.length + selectedProPersonas.value.length > 0,
  )
  const canGenerate = computed(() => selectedScenes.value.length > 0)

  // 衍生:组合数量 (人群×场景, 用于底部预估栏)
  const comboCount = computed(
    () =>
      (selectedBasePersonas.value.length + selectedProPersonas.value.length) *
      selectedScenes.value.length,
  )

  function setProduct(p: Product) {
    selectedProduct.value = p
  }

  function clearProduct() {
    selectedProduct.value = null
  }

  function setChannel(k: string) {
    selectedChannel.value = k
  }

  function toggleBasePersona(k: string) {
    const idx = selectedBasePersonas.value.indexOf(k)
    if (idx >= 0) selectedBasePersonas.value.splice(idx, 1)
    else selectedBasePersonas.value.push(k)
  }

  function toggleProPersona(k: string) {
    const idx = selectedProPersonas.value.indexOf(k)
    if (idx >= 0) selectedProPersonas.value.splice(idx, 1)
    else selectedProPersonas.value.push(k)
  }

  function toggleScene(k: string) {
    const idx = selectedScenes.value.indexOf(k)
    if (idx >= 0) selectedScenes.value.splice(idx, 1)
    else selectedScenes.value.push(k)
  }

  function reset() {
    selectedProduct.value = null
    selectedChannel.value = 'ztc'
    selectedBasePersonas.value = ['bp2']
    selectedProPersonas.value = ['urban_f']
    selectedScenes.value = ['s1']
    customPersonas.value = []
    customScenes.value = []
    sessionStorage.removeItem(STORAGE_KEY)
  }

  function addCustomPersona(p: ProPersona): void {
    if (customPersonas.value.some((x) => x.k === p.k)) return
    customPersonas.value.unshift(p)
    if (!selectedProPersonas.value.includes(p.k)) {
      selectedProPersonas.value.push(p.k)
    }
  }

  function addCustomScene(s: SceneSub): void {
    if (customScenes.value.some((x) => x.k === s.k)) return
    customScenes.value.unshift(s)
    if (!selectedScenes.value.includes(s.k)) {
      selectedScenes.value.push(s.k)
    }
  }

  function currentStep(): WizardStep {
    if (!selectedProduct.value) return 'input'
    if (!canProceedToScene.value) return 'persona'
    return 'scene'
  }

  return {
    selectedProduct,
    selectedChannel,
    selectedBasePersonas,
    selectedProPersonas,
    selectedScenes,
    customPersonas,
    customScenes,
    canProceedToPersona,
    canProceedToScene,
    canGenerate,
    comboCount,
    setProduct,
    clearProduct,
    setChannel,
    toggleBasePersona,
    toggleProPersona,
    toggleScene,
    addCustomPersona,
    addCustomScene,
    reset,
    currentStep,
  }
})
