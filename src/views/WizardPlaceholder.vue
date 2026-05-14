<!--
  Wizard 占位页 (W3 完整实现)
  当前只是路由可达的占位, W3 W3-W5 替换为真正的三步向导
-->
<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="flex h-full flex-col items-center justify-center gap-4 px-6">
    <div class="text-22 font-black text-fg-100">三步向导 · W3 实现中</div>
    <p class="text-10 text-fg-60">
      W3-W5 将在此实现: 商品选择 → 人群洞察 → 场景洞察
    </p>
    <button
      class="rounded-xl bg-gradient-cta px-4 py-2 text-11 font-bold text-white"
      @click="router.push('/')"
    >
      ← 返回首页
    </button>
  </div>
</template>
