<!--
  Results · 结果展示页 (浮窗模式)
-->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useTasksStore, type TaskImage } from '@/stores/tasks'
import { useValidationScore } from '@/composables/useValidationScore'
import { useWizardStore } from '@/stores/wizard'
import ModalShell from '@/components/templates/ModalShell.vue'
import RegenPromptModal from '@/components/organisms/RegenPromptModal.vue'
import ValidationScoreCard from '@/components/organisms/ValidationScoreCard.vue'
import Tag from '@/components/atoms/Tag.vue'

const router = useRouter()
const route = useRoute()
const tasks = useTasksStore()
const wizard = useWizardStore()

const taskId = computed(() => route.params.id as string)
const currentTask = computed(() => tasks.getTask(taskId.value))

// W7+ B4.8 重新生成 Prompt 弹窗
const regenImage = ref<TaskImage | null>(null)
const regenLoading = ref(false)

// W7+ B4.7 AI 创意验证 Tab1
const valMode = ref(false)
const valImg = ref<TaskImage | null>(null)
const validation = useValidationScore()

const DEFAULT_PROMPT_TEMPLATE = `晨光从纱帘间洒落, 产品置于大理石梳妆台上, 暖金色渐变背景营造仪式感的私密空间. 模特以半身侧脸入镜, 自然光感勾勒轮廓. 画面只传递一个核心信息——第七代修护力升级.

风格: 高级感、生活化、单核心卖点
构图: 半身肖像 + 渐变背景 + 产品占比 40%
色调: 暖白 + 香槟金 + 浅绿点缀`

onMounted(() => {
  if (!currentTask.value) router.replace('/tasks')
})

function close() {
  router.push('/tasks')
}

function newTask() {
  router.push('/wizard/input')
}

function openRegen(img: TaskImage) {
  regenImage.value = img
}

function closeRegen() {
  if (regenLoading.value) return
  regenImage.value = null
}

async function handleRegenerate(_prompt: string) {
  if (!currentTask.value || !regenImage.value) return
  regenLoading.value = true
  await new Promise((r) => setTimeout(r, 1500))
  tasks.appendResultToTask(currentTask.value.id)
  regenLoading.value = false
  regenImage.value = null
}

async function openValidation() {
  if (!currentTask.value || currentTask.value.results.length === 0) return
  valMode.value = true
  valImg.value = currentTask.value.results[0] ?? null
  if (!valImg.value) return
  await runValidation(valImg.value)
}

async function runValidation(img: TaskImage) {
  if (!currentTask.value) return
  // 从任务名提取人群+场景 (任务名格式: 商品·人群/场景)
  const namePart = currentTask.value.name.split('·')[1] ?? ''
  const [personaLabel = '都市精致女性', sceneLabel = '日常使用'] = namePart.split('/')
  await validation.evaluate({
    productName: wizard.selectedProduct?.name ?? currentTask.value.name.split('·')[0] ?? '商品',
    productCategory: wizard.selectedProduct?.cat ?? '通用',
    channel: wizard.selectedChannel,
    personaLabel,
    sceneLabel,
    imageLabel: img.label,
  })
}

async function switchValImage(img: TaskImage) {
  valImg.value = img
  await runValidation(img)
}

function closeValidation() {
  valMode.value = false
  validation.reset()
}
</script>

<template>
  <ModalShell @close="close">
    <template v-if="currentTask">
      <!-- Header -->
      <div
        class="flex flex-shrink-0 items-center justify-between border-b border-white/5 px-5 py-2.5"
      >
        <div class="flex items-center gap-2">
          <span class="text-12 font-bold text-fg-100">{{ currentTask.name }}</span>
          <Tag>{{ currentTask.results.length }}张</Tag>
        </div>
        <button
          v-if="!valMode"
          class="rounded-lg border border-status-completed/20 bg-status-completed/[0.1] px-3 py-1.5 text-9 font-bold text-status-completed transition-transform hover:scale-105"
          :disabled="!currentTask?.results.length"
          @click="openValidation"
        >
          🔬 AI 创意验证
        </button>
        <button
          v-else
          class="text-10 text-fg-60 hover:text-fg-100"
          @click="closeValidation"
        >
          ← 返回网格
        </button>
      </div>

      <!-- W7+ B4.7 AI 创意验证 视图 -->
      <div
        v-if="valMode"
        class="min-h-0 flex-1 overflow-y-auto p-4"
      >
        <div class="mx-auto flex max-w-3xl gap-4">
          <!-- 左: 当前评估的图 -->
          <div class="flex-1">
            <div
              class="relative overflow-hidden rounded-xl"
              style="aspect-ratio: 1"
            >
              <img
                v-if="valImg"
                :src="valImg.src"
                alt=""
                class="h-full w-full object-cover"
              />
            </div>
            <p class="mt-2 text-center text-9 text-fg-60">
              当前评估: {{ valImg?.label ?? '-' }}
              <span
                v-if="validation.traceId.value"
                class="ml-1 font-mono text-7 text-fg-40"
              >
                trace {{ validation.traceId.value.slice(0, 8) }}
              </span>
            </p>
          </div>

          <!-- 右: 评分 -->
          <div class="w-[260px]">
            <ValidationScoreCard
              :result="validation.result.value"
              :loading="validation.state.value === 'calling'"
              :error="validation.error.value"
            />
          </div>
        </div>

        <!-- 底部图片切换 -->
        <div
          v-if="currentTask && currentTask.results.length > 1"
          class="mt-4 flex items-center justify-center gap-2"
        >
          <span class="text-8 text-fg-40">切换图片:</span>
          <div
            v-for="r in currentTask.results"
            :key="r.id"
            class="h-10 w-10 cursor-pointer overflow-hidden rounded-lg"
            :class="
              r.id === valImg?.id
                ? 'border-2 border-status-completed opacity-100'
                : 'border border-white/[0.06] opacity-50'
            "
            @click="switchValImage(r)"
          >
            <img :src="r.src" alt="" class="h-full w-full object-cover" />
          </div>
        </div>
      </div>

      <!-- 结果网格 (非验证模式) -->
      <div v-else class="min-h-0 flex-1 overflow-y-auto p-4">
        <div class="grid grid-cols-3 gap-2.5">
          <div
            v-for="(img, idx) in currentTask.results"
            :key="img.id"
            class="group relative cursor-pointer overflow-hidden rounded-xl shadow-card transition-transform hover:-translate-y-0.5"
          >
            <div
              v-if="idx === 0"
              class="absolute left-1.5 top-1.5 z-10 rounded-md bg-status-completed/80 px-1.5 py-0.5"
            >
              <span class="text-7 font-bold text-white">⭐推荐</span>
            </div>
            <div class="aspect-square">
              <img
                :src="img.src"
                alt=""
                class="h-full w-full object-cover brightness-[0.88] transition-all group-hover:brightness-100"
              />
              <div
                class="pointer-events-none absolute inset-x-0 bottom-0 h-12"
                style="
                  background: linear-gradient(to top, rgba(10, 12, 26, 0.85), transparent);
                "
              />
              <div class="absolute inset-x-1.5 bottom-1.5">
                <span class="text-10 font-bold text-white">{{ img.label }}</span>
                <div
                  class="mt-1 flex gap-1 opacity-0 transition-all group-hover:opacity-100"
                >
                  <button
                    class="rounded bg-brand-primary/80 px-1.5 py-0.5 text-7 font-semibold text-white hover:bg-brand-primary"
                    @click.stop="openRegen(img)"
                  >
                    🔄 重新生成
                  </button>
                  <button
                    disabled
                    class="cursor-not-allowed rounded bg-status-high-potential/80 px-1.5 py-0.5 text-7 font-semibold text-white opacity-50"
                  >
                    ✏️ 编辑
                  </button>
                  <button
                    class="rounded bg-status-completed/80 px-1.5 py-0.5 text-7 font-semibold text-white hover:bg-status-completed"
                  >
                    📥 下载
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部 -->
      <div class="flex-shrink-0 border-t border-white/5 px-5 py-3">
        <div class="flex items-center justify-between">
          <div class="flex gap-2">
            <button
              disabled
              class="cursor-not-allowed rounded-xl border border-white/[0.06] px-3 py-1.5 text-10 text-fg-60 opacity-40"
            >
              全部重生 (W7+)
            </button>
            <button
              disabled
              class="cursor-not-allowed rounded-xl border border-white/[0.06] px-3 py-1.5 text-10 text-fg-60 opacity-40"
            >
              导出 zip (W7+)
            </button>
          </div>
          <button
            class="rounded-xl bg-gradient-cta px-5 py-2 text-11 font-bold text-white shadow-cta transition-transform hover:scale-105"
            @click="newTask"
          >
            ➕ 新建任务
          </button>
        </div>
      </div>
    </template>

    <!-- W7+ B4.8 重新生成 Prompt 弹窗 -->
    <RegenPromptModal
      :open="regenImage !== null"
      :image-src="regenImage?.src ?? ''"
      :image-label="regenImage?.label ?? ''"
      :initial-prompt="DEFAULT_PROMPT_TEMPLATE"
      :loading="regenLoading"
      @close="closeRegen"
      @regenerate="handleRegenerate"
    />
  </ModalShell>
</template>
