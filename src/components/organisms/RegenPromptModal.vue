<!--
  RegenPromptModal · 重新生成 Prompt 弹窗
  对应原型: regenImg popup (line 433-441)
  对应 PRD §5.3 重新生成 / 宪法 B4.8
-->
<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  open: boolean
  imageSrc: string
  imageLabel: string
  initialPrompt: string
  loading?: boolean
}>()

const emit = defineEmits<{
  close: []
  regenerate: [prompt: string]
}>()

const promptText = ref(props.initialPrompt)

// 每次打开时重置 promptText
watch(
  () => props.open,
  (v) => {
    if (v) promptText.value = props.initialPrompt
  },
)

function onEsc(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open && !props.loading) emit('close')
}
onMounted(() => window.addEventListener('keydown', onEsc))
onUnmounted(() => window.removeEventListener('keydown', onEsc))

function handleOverlayClick(e: MouseEvent) {
  if (e.target === e.currentTarget && !props.loading) emit('close')
}

function handleRegen() {
  if (!promptText.value.trim() || props.loading) return
  emit('regenerate', promptText.value.trim())
}
</script>

<template>
  <div
    v-if="open"
    class="absolute inset-0 z-40 flex items-center justify-center"
    style="background: rgba(6, 8, 18, 0.8); backdrop-filter: blur(8px)"
    @click="handleOverlayClick"
  >
    <div
      class="w-[400px] rounded-2xl border border-white/[0.08] p-5 shadow-modal"
      style="background: #0e101e"
    >
      <!-- 头部: 缩略图 + 标题 -->
      <div class="mb-4 flex items-center gap-3">
        <img
          :src="imageSrc"
          alt=""
          class="h-14 w-14 rounded-lg object-cover"
        />
        <div>
          <p class="text-11 font-bold text-fg-100">
            🔄 重新生成 · {{ imageLabel }}
          </p>
          <p class="text-8 text-fg-40">修改生图提示词后点击重新生成</p>
        </div>
      </div>

      <!-- Prompt 编辑 -->
      <textarea
        v-model="promptText"
        :disabled="loading"
        rows="6"
        class="mb-3 w-full resize-none rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-9 text-fg-100 placeholder:text-fg-40 focus:border-purple-30 focus:outline-none disabled:opacity-50"
      />

      <!-- 操作按钮 -->
      <div class="flex justify-end gap-2">
        <button
          :disabled="loading"
          class="rounded-xl px-4 py-2 text-10 text-fg-60 transition-colors hover:text-fg-100 disabled:opacity-30"
          @click="emit('close')"
        >
          取消
        </button>
        <button
          :disabled="!promptText.trim() || loading"
          class="rounded-xl bg-gradient-cta px-4 py-2 text-10 font-bold text-white transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:scale-100"
          @click="handleRegen"
        >
          {{ loading ? '⟳ 生成中…' : '🔄 重新生成' }}
        </button>
      </div>
    </div>
  </div>
</template>
