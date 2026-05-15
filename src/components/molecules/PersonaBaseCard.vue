<!--
  PersonaBaseCard · 达摩盘八大基础人群卡片
  对应原型: BASE_PERSONAS.map(bp => <div className="flex flex-col...">)
  对应 DESIGN.md §4.2
-->
<script setup lang="ts">
import Check from '@/components/atoms/Check.vue'

defineProps<{
  label: string
  checked: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()
</script>

<template>
  <div
    class="flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-1 py-2.5 transition-all hover:-translate-y-px"
    :class="
      checked
        ? 'border-purple-30 bg-purple-40'
        : 'border-white/[0.04] bg-white/[0.015]'
    "
    @click="emit('toggle')"
  >
    <span
      class="text-10 font-semibold"
      :class="checked ? 'text-fg-100' : 'text-fg-60'"
    >
      {{ label }}
    </span>
    <Check :checked="checked" />
  </div>
</template>
