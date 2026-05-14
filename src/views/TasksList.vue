<!--
  TasksList · 任务列表视图
  对应原型: homeView === "tasks" 部分 (line 481-490)
  对应 PRD §5.4
-->
<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useTasksStore, type Task } from '@/stores/tasks'

const router = useRouter()
const tasks = useTasksStore()

const hoverTask = ref<Task | null>(null)

function openTask(t: Task) {
  if (t.status === 'completed') {
    router.push(`/results/${t.id}`)
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5 px-6 py-6">
    <!-- 3 卡片统计 -->
    <div class="grid grid-cols-3 gap-4">
      <div
        v-for="stat in [
          { l: '全部', v: tasks.tasks.length, c: 'text-brand-primary' },
          { l: '生成中', v: tasks.generating.length, c: 'text-status-generating' },
          { l: '已完成', v: tasks.completed.length, c: 'text-status-completed' },
        ]"
        :key="stat.l"
        class="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3"
      >
        <p class="text-20 font-black" :class="stat.c">{{ stat.v }}</p>
        <p class="text-9 text-fg-40">{{ stat.l }}</p>
      </div>
    </div>

    <!-- 生成中 -->
    <div v-if="tasks.generating.length">
      <div class="mb-2 flex items-center gap-2">
        <span class="relative flex h-2 w-2">
          <span
            class="absolute h-full w-full animate-ping rounded-full bg-status-generating opacity-75"
          />
          <span class="relative h-2 w-2 rounded-full bg-status-generating" />
        </span>
        <span class="text-10 font-bold uppercase text-status-generating">
          生成中
        </span>
      </div>
      <div
        v-for="t in tasks.generating"
        :key="t.id"
        class="mb-1.5 flex items-center gap-3 rounded-xl border border-status-generating/15 bg-status-generating/[0.03] px-4 py-3"
      >
        <svg
          class="h-4 w-4 animate-spin text-status-generating"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="2"
            opacity=".3"
          />
          <path
            d="M12 2a10 10 0 0 1 10 10"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
        <p class="truncate text-11 font-semibold text-fg-100">{{ t.name }}</p>
      </div>
    </div>

    <!-- 已完成 -->
    <div v-if="tasks.completed.length">
      <div class="mb-2 flex items-center gap-2">
        <span class="h-2 w-2 rounded-full bg-status-completed" />
        <span class="text-10 font-bold uppercase text-fg-60">已完成</span>
      </div>
      <div
        v-for="t in tasks.completed"
        :key="t.id"
        class="relative mb-1.5"
      >
        <div
          class="group flex cursor-pointer items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 transition-transform hover:-translate-y-0.5"
          @click="openTask(t)"
          @mouseenter="hoverTask = t"
          @mouseleave="hoverTask = null"
        >
          <img :src="t.thumb" alt="" class="h-10 w-10 flex-shrink-0 rounded-xl object-cover" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-11 font-semibold text-fg-100">{{ t.name }}</p>
            <span class="text-9 text-fg-40">{{ t.time }} · {{ t.results.length }}张</span>
          </div>
          <span
            class="text-10 text-brand-primary opacity-0 transition-opacity group-hover:opacity-100"
          >
            查看 →
          </span>
        </div>
        <!-- hover 缩略图预览 -->
        <div
          v-if="hoverTask?.id === t.id && t.results.length"
          class="absolute bottom-full left-16 z-30 mb-2 overflow-x-auto whitespace-nowrap rounded-xl border border-white/[0.08] px-2 py-2 shadow-tip"
          style="background: rgba(14, 16, 30, 0.96); backdrop-filter: blur(16px); max-width: calc(100vw - 120px)"
          @mouseenter="hoverTask = t"
          @mouseleave="hoverTask = null"
        >
          <div class="flex gap-2">
            <div
              v-for="r in t.results"
              :key="r.id"
              class="relative h-20 w-20 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg transition-transform hover:scale-105"
              @click.stop="openTask(t)"
            >
              <img :src="r.src" alt="" class="h-full w-full object-cover" />
              <span class="absolute bottom-0.5 left-1 text-7 font-bold text-white">
                {{ r.label }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div
      v-if="!tasks.generating.length && !tasks.completed.length"
      class="rounded-2xl border border-dashed border-white/[0.08] py-12 text-center"
    >
      <p class="text-11 text-fg-60">还没有任务</p>
      <p class="mt-1 text-9 text-fg-40">回首页点击「开始创作」</p>
    </div>
  </div>
</template>
