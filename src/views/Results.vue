<!--
  Results · 结果展示页 (浮窗模式)
-->
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useTasksStore } from '@/stores/tasks'
import ModalShell from '@/components/templates/ModalShell.vue'
import Tag from '@/components/atoms/Tag.vue'

const router = useRouter()
const route = useRoute()
const tasks = useTasksStore()

const taskId = computed(() => route.params.id as string)
const currentTask = computed(() => tasks.getTask(taskId.value))

onMounted(() => {
  if (!currentTask.value) router.replace('/tasks')
})

function close() {
  router.push('/tasks')
}

function newTask() {
  router.push('/wizard/input')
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
          disabled
          class="cursor-not-allowed rounded-lg border border-status-completed/20 bg-status-completed/[0.1] px-3 py-1.5 text-9 font-bold text-status-completed opacity-50"
          title="W7+ 实现"
        >
          🔬 AI创意验证 (W7+)
        </button>
      </div>

      <!-- 结果网格 -->
      <div class="min-h-0 flex-1 overflow-y-auto p-4">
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
                    disabled
                    class="cursor-not-allowed rounded bg-brand-primary/80 px-1.5 py-0.5 text-7 font-semibold text-white opacity-50"
                    title="W7+ 实现"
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
  </ModalShell>
</template>
