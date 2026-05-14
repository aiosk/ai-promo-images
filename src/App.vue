<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/organisms/AppHeader.vue'

const route = useRoute()

const showNewTaskButton = computed(() => {
  // Tasks view 上显示 "新建任务" 按钮
  return route.path === '/tasks'
})
</script>

<template>
  <div class="relative flex h-screen w-screen flex-col overflow-hidden bg-bg-0 text-fg-100">
    <AppHeader :show-new-task="showNewTaskButton" />
    <!-- 背景 view: Hero / TasksList -->
    <main class="relative min-h-0 flex-1 overflow-y-auto">
      <RouterView />
    </main>
    <!-- Modal layer: 三步向导 / Generating / Results -->
    <RouterView name="modal" />
  </div>
</template>
