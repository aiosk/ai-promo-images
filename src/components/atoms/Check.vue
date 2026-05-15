<!--
  Check 原子组件
  对应原型: const Check = ({ checked, color }) => <div ...>
  对应 DESIGN.md §4.1
-->
<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    checked: boolean
    color?: 'purple' | 'gold' | 'green'
  }>(),
  { color: 'purple' },
)

const emit = defineEmits<{
  'update:checked': [value: boolean]
}>()

const colorMap = {
  purple: { border: '#a78bfa', bg: '#a78bfa' },
  gold: { border: '#d4af37', bg: '#d4af37' },
  green: { border: '#10b981', bg: '#10b981' },
}

function handleClick() {
  emit('update:checked', !props.checked)
}
</script>

<template>
  <div
    class="flex h-4 w-4 flex-shrink-0 cursor-pointer items-center justify-center rounded border transition-all"
    :style="{
      borderColor: checked ? colorMap[color].border : '#555d78',
      background: checked ? colorMap[color].bg : 'transparent',
    }"
    @click="handleClick"
  >
    <svg
      v-if="checked"
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      stroke-width="4"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  </div>
</template>
