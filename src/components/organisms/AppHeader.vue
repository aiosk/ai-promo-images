<!--
  AppHeader · 顶部导航
  对应原型: <div className="flex items-center justify-between px-6 py-3...">
  对应 DESIGN.md §4.3
-->
<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

defineProps<{
  showNewTask?: boolean
}>()

function goHome() {
  // POC: Logo 点击始终回 Hero. Tasks 视图通过 "新建任务" 按钮间接到达
  router.push('/')
}

function goNewTask() {
  router.push('/wizard/input')
}
</script>

<template>
  <header
    class="flex flex-shrink-0 items-center justify-between border-b border-white/5 bg-bg-0 px-6 py-3"
    style="z-index: 10"
  >
    <div class="flex cursor-pointer items-center gap-3" @click="goHome">
      <div
        class="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-cta text-12 font-black text-white"
      >
        D
      </div>
      <p class="text-14 font-bold text-fg-100">AI 推广图</p>
    </div>

    <button
      v-if="showNewTask"
      class="rounded-xl bg-gradient-cta px-4 py-2 text-11 font-bold text-white transition-transform hover:scale-105"
      @click="goNewTask"
    >
      ➕ 新建任务
    </button>
  </header>
</template>
