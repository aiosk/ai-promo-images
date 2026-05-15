<!--
  StepInput · 三步向导 Step 1: 商品信息 (浮窗模式)
  对应原型: modal === "input" 部分
-->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useWizardStore } from '@/stores/wizard'
import ModalShell from '@/components/templates/ModalShell.vue'
import StepBar from '@/components/molecules/StepBar.vue'
import BottomBar from '@/components/organisms/BottomBar.vue'
import Tag from '@/components/atoms/Tag.vue'
import productsData from '@/mocks/products.json'
import personasData from '@/mocks/personas.json'
import scenesData from '@/mocks/scenes.json'
import type { Product, WizardStep, ProPersona, SceneSub } from '@/types/domain'

const router = useRouter()
const wizard = useWizardStore()

const products = productsData as Product[]
const proPersonas = personasData.pro as ProPersona[]
const allScenes = (scenesData as { subs: SceneSub[] }[]).flatMap((g) => g.subs)

const searchQ = ref('')
const searchOpen = ref(false)

const filtered = computed(() =>
  products.filter(
    (p) => p.name.includes(searchQ.value) || p.cat.includes(searchQ.value),
  ),
)

const CHANNELS = [
  { k: 'ztc', l: '直通车', icon: '🎯' },
  { k: 'ylmf', l: '引力魔方', icon: '🧲' },
  { k: 'wxt', l: '万相台', icon: '🌐' },
  { k: 'zbj', l: '直播间', icon: '📺' },
] as const

// BottomBar 数据
const selPersonas = computed(() =>
  proPersonas.filter((p) => wizard.selectedProPersonas.includes(p.k)),
)
const selScenes = computed(() =>
  allScenes.filter((s) => wizard.selectedScenes.includes(s.k)),
)

function selectProduct(p: Product) {
  wizard.setProduct(p)
  searchOpen.value = false
  searchQ.value = ''
}

function handleSearchBlur() {
  // 延迟关闭让 mousedown 选中先触发 (200ms)
  window.setTimeout(() => {
    searchOpen.value = false
  }, 200)
}

function close() {
  router.push('/')
}

function next() {
  if (!wizard.canProceedToPersona) return
  router.push('/wizard/persona')
}

function navigateStep(step: WizardStep) {
  router.push(`/wizard/${step}`)
}
</script>

<template>
  <ModalShell @close="close">
    <StepBar current="input" @navigate="navigateStep" />

    <!-- 主区 -->
    <div class="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-6">
      <div class="w-full max-w-sm">
        <!-- 商品 -->
        <div class="mb-5">
          <label class="mb-1.5 block text-10 font-medium text-fg-40">推广商品</label>
          <div class="relative">
            <div
              v-if="wizard.selectedProduct"
              class="flex items-center gap-3 rounded-2xl border border-purple-30 bg-white/[0.03] p-3"
            >
              <img
                :src="wizard.selectedProduct.thumb"
                alt=""
                class="h-9 w-9 rounded-xl object-cover"
              />
              <div class="min-w-0 flex-1">
                <p class="truncate text-11 font-semibold text-fg-100">
                  {{ wizard.selectedProduct.name }}
                </p>
                <Tag>{{ wizard.selectedProduct.cat }}</Tag>
              </div>
              <button
                class="text-xs text-fg-60 hover:text-fg-100"
                @click="wizard.clearProduct"
              >
                ✕
              </button>
            </div>

            <div v-else>
              <input
                v-model="searchQ"
                type="text"
                placeholder="🔍 搜索商品…"
                class="w-full rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-2.5 text-11 text-fg-100 focus:border-purple-30 focus:outline-none"
                @focus="searchOpen = true"
                @blur="handleSearchBlur"
              />
              <div
                v-if="searchOpen"
                class="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-2xl border border-white/[0.07] bg-bg-20"
              >
                <div
                  v-for="p in filtered"
                  :key="p.id"
                  class="flex cursor-pointer items-center gap-3 border-b border-white/[0.04] px-4 py-2 last:border-0 hover:bg-purple-40"
                  @mousedown="selectProduct(p)"
                >
                  <img
                    :src="p.thumb"
                    alt=""
                    class="h-7 w-7 rounded-lg object-cover"
                  />
                  <p class="text-10 text-fg-100">{{ p.name }}</p>
                  <Tag class="ml-auto">{{ p.cat }}</Tag>
                </div>
                <div
                  v-if="filtered.length === 0"
                  class="px-4 py-3 text-center text-9 text-fg-40"
                >
                  无匹配商品
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 投放渠道 -->
        <div class="mb-5">
          <label class="mb-1.5 block text-10 font-medium text-fg-40">投放渠道</label>
          <div class="flex gap-1.5">
            <button
              v-for="ch in CHANNELS"
              :key="ch.k"
              class="flex flex-1 items-center justify-center gap-1 rounded-xl border py-2 text-9 transition-colors"
              :class="
                wizard.selectedChannel === ch.k
                  ? 'border-purple-30 bg-purple-40 text-fg-100'
                  : 'border-white/[0.07] bg-transparent text-fg-60'
              "
              @click="wizard.setChannel(ch.k)"
            >
              <span>{{ ch.icon }}</span>
              {{ ch.l }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <BottomBar
      :personas="selPersonas"
      :scenes="selScenes"
      cta-label="下一步 · 人群洞察 →"
      :disabled="!wizard.canProceedToPersona"
      @cta="next"
    />
  </ModalShell>
</template>
