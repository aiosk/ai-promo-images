import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import HomeHero from './views/HomeHero.vue'
import TasksList from './views/TasksList.vue'
import StepInput from './views/Wizard/StepInput.vue'
import StepPersona from './views/Wizard/StepPersona.vue'
import StepScene from './views/Wizard/StepScene.vue'
import Generating from './views/Generating.vue'
import Results from './views/Results.vue'
import './style.css'

/**
 * 路由架构: 双 RouterView (default = 背景, modal = 浮窗)
 * 对应原型: Hero/Tasks 永久背景, 三步向导/生成/结果是 modal
 */
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', components: { default: HomeHero } },
    { path: '/tasks', components: { default: TasksList } },
    { path: '/wizard/input', components: { default: HomeHero, modal: StepInput } },
    { path: '/wizard/persona', components: { default: HomeHero, modal: StepPersona } },
    { path: '/wizard/scene', components: { default: HomeHero, modal: StepScene } },
    {
      path: '/generating',
      components: { default: TasksList, modal: Generating },
    },
    {
      path: '/results/:id',
      components: { default: TasksList, modal: Results },
    },
    { path: '/wizard/:rest(.*)?', redirect: '/wizard/input' },
  ],
})

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
