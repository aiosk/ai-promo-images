<!--
  Tag 原子组件
  对应原型: const Tag = ({ children, color, bg }) => <span ...>
  对应 DESIGN.md §4.1
-->
<script setup lang="ts">
import { computed } from 'vue'

type TagColor = 'purple' | 'gold' | 'green' | 'success' | 'ai'

const props = withDefaults(
  defineProps<{
    color?: TagColor
  }>(),
  { color: 'purple' },
)

const styleMap: Record<
  TagColor,
  { text: string; bg: string }
> = {
  purple: { text: 'text-brand-primary', bg: 'bg-purple-40' },
  ai: { text: 'text-status-ai', bg: 'bg-purple-40' },
  gold: { text: 'text-status-high-potential', bg: 'bg-gold-50/10' },
  green: { text: 'text-status-completed', bg: 'bg-green-50/10' },
  success: { text: 'text-status-completed', bg: 'bg-green-50/10' },
}

const cls = computed(() => {
  const s = styleMap[props.color]
  return `${s.text} ${s.bg}`
})
</script>

<template>
  <span
    class="inline-block whitespace-nowrap rounded-md px-1.5 py-0.5 text-9 font-medium"
    :class="cls"
  >
    <slot />
  </span>
</template>
