<!--
  ModalShell · 通用浮窗壳
  对应原型: line 494-499 modal 容器
-->
<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

const props = withDefaults(
  defineProps<{
    closable?: boolean
    height?: 'normal' | 'short'
  }>(),
  { closable: true, height: 'normal' },
)

const emit = defineEmits<{
  close: []
}>()

function handleOverlayClick(e: MouseEvent) {
  if (e.target === e.currentTarget && props.closable) {
    emit('close')
  }
}

function onEsc(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.closable) emit('close')
}

onMounted(() => window.addEventListener('keydown', onEsc))
onUnmounted(() => window.removeEventListener('keydown', onEsc))
</script>

<template>
  <div
    class="absolute inset-0 z-20 flex items-center justify-center"
    style="background: rgba(6, 8, 18, 0.6); backdrop-filter: blur(8px)"
    @click="handleOverlayClick"
  >
    <div
      class="relative flex flex-col overflow-hidden rounded-[20px] border border-white/[0.06] shadow-modal transition-all duration-200"
      style="background: #0e101e"
      :style="{
        width: 'min(90vw, 560px)',
        height: height === 'short' ? 'min(80vh, 540px)' : 'min(85vh, 700px)',
      }"
    >
      <button
        v-if="closable"
        class="absolute right-3 top-3 z-50 flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-xs text-fg-60 transition-transform hover:scale-110 hover:text-fg-100"
        @click="emit('close')"
      >
        ✕
      </button>
      <slot />
    </div>
  </div>
</template>
