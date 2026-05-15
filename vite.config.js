import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';
export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    server: {
        port: 5173,
        host: true,
        proxy: {
            // W4 收口: /api 转发到 Vercel Functions dev server (vercel dev 默认 :3000)
            // 启动方式: 终端A `vercel dev` (起 functions) + 终端B `npm run dev` (起 vite)
            // 若不跑 vercel dev, pipeline 调用会失败, UI 显示友好错误并仍可走 Mock 流程
            '/api': {
                target: 'http://localhost:3000',
                changeOrigin: true,
            },
        },
    },
});
