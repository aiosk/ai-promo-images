<!--
  HomeHero · 首页 Hero 视图
  对应原型: {homeView === "hero" ? <> HERO ... </>}
  对应 PRD §4.1 / §4.2
-->
<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const claims = [
  '💡 精准人群×场景 CTR提升2.4×',
  '💡 VOC驱动 互动率Top5%',
  '💡 AI归因 90%预测准确率',
]

function startCreate() {
  router.push('/wizard/input')
}
</script>

<template>
  <div class="relative flex h-full flex-col items-center justify-center overflow-hidden px-6 py-16">
    <!-- 紫色径向光晕 -->
    <div
      class="pointer-events-none absolute inset-0"
      style="
        background: radial-gradient(
          ellipse at 50% 30%,
          rgba(124, 58, 237, 0.08) 0%,
          transparent 60%
        );
      "
    />

    <div class="relative text-center">
      <!-- 主图标 -->
      <div
        class="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-30"
        style="
          background: linear-gradient(
            135deg,
            rgba(124, 58, 237, 0.15),
            rgba(167, 139, 250, 0.1)
          );
        "
      >
        <span class="text-2xl">🎨</span>
      </div>

      <!-- 标题 -->
      <p class="mb-2 text-22 font-black text-fg-100">为你的品牌创造</p>
      <p class="mb-4 text-22 font-black text-brand-primary">下一张高点击素材</p>

      <!-- 副标题 -->
      <p class="mb-2 text-10 text-fg-60">洞察人群 · 匹配场景 · 数据验证</p>
      <p class="mb-8 text-9 italic text-fg-40">你的创意判断,AI的数据加持</p>

      <!-- CTA 按钮 (含 shimmer 动效) -->
      <button
        class="relative overflow-hidden rounded-2xl bg-gradient-cta px-8 py-3.5 text-14 font-black text-white shadow-cta transition-transform hover:scale-105 active:scale-95"
        @click="startCreate"
      >
        <span
          class="absolute inset-0 animate-shimmer bg-gradient-shimmer"
          style="background-size: 200% 100%"
        />
        <span class="relative">开始创作 →</span>
      </button>

      <!-- 卖点 chips -->
      <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
        <span
          v-for="claim in claims"
          :key="claim"
          class="rounded-full border border-white/5 bg-white/[0.03] px-2.5 py-1 text-8 text-fg-40"
        >
          {{ claim }}
        </span>
      </div>
    </div>
  </div>
</template>
