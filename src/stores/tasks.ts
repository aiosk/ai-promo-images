import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface TaskImage {
  id: string
  src: string
  label: string
}

export type TaskStatus = 'generating' | 'completed'

export interface Task {
  id: string
  name: string
  thumb: string
  status: TaskStatus
  time: string
  results: TaskImage[]
}

const STORAGE_KEY = 'tasks-state-v1'
const MOCK_IMAGES = [
  'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&h=600&fit=crop',
]

function mkResults(): TaskImage[] {
  return MOCK_IMAGES.map((s, i) => ({
    id: `r${i}`,
    src: s,
    label: `方案${String.fromCharCode(65 + i)}`,
  }))
}

function loadPersisted(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Task[]) : []
  } catch {
    return []
  }
}

function persist(tasks: Task[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    /* noop */
  }
}

const SEED: Task[] = [
  {
    id: 't1',
    name: '小棕瓶·精致女性/晨间急救',
    thumb: MOCK_IMAGES[0],
    status: 'completed',
    time: '03-22',
    results: mkResults(),
  },
  {
    id: 't2',
    name: 'Nike270·Z世代/户外运动',
    thumb: MOCK_IMAGES[3],
    status: 'completed',
    time: '03-21',
    results: mkResults().slice(0, 4),
  },
]

export const useTasksStore = defineStore('tasks', () => {
  const persisted = loadPersisted()
  const tasks = ref<Task[]>(persisted.length ? persisted : SEED)
  let tidCounter = 100

  const generating = computed(() => tasks.value.filter((t) => t.status === 'generating'))
  const completed = computed(() => tasks.value.filter((t) => t.status === 'completed'))

  function getTask(id: string): Task | undefined {
    return tasks.value.find((t) => t.id === id)
  }

  function todayLabel(): string {
    const d = new Date()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${mm}-${dd}`
  }

  function createTasks(
    productName: string,
    productThumb: string,
    combos: { persona: string; scene: string }[],
  ): Task[] {
    const time = todayLabel()
    const newTasks: Task[] = combos.map((c) => ({
      id: `t-${tidCounter++}`,
      name: `${productName}·${c.persona}/${c.scene}`,
      thumb: productThumb,
      status: 'generating',
      time,
      results: [],
    }))
    tasks.value = [...newTasks, ...tasks.value]
    persist(tasks.value)

    // 模拟生成完成: 每个任务 10-15 秒后变为 completed
    newTasks.forEach((nt, i) => {
      setTimeout(() => {
        const t = tasks.value.find((x) => x.id === nt.id)
        if (t) {
          t.status = 'completed'
          t.results = mkResults()
          persist(tasks.value)
        }
      }, 10000 + i * 1500)
    })

    return newTasks
  }

  /**
   * 追加新结果到指定任务 (B4.8 重新生成)
   * POC: src 用随机 MOCK_IMAGES, label 自动按字母序递增
   */
  function appendResultToTask(taskId: string): TaskImage | null {
    const task = tasks.value.find((t) => t.id === taskId)
    if (!task) return null
    const nextLabel = `方案${String.fromCharCode(65 + task.results.length)}`
    const src = MOCK_IMAGES[Math.floor(Math.random() * MOCK_IMAGES.length)]
    const newImage: TaskImage = {
      id: `regen-${Date.now()}`,
      src,
      label: nextLabel,
    }
    task.results.push(newImage)
    persist(tasks.value)
    return newImage
  }

  return {
    tasks,
    generating,
    completed,
    getTask,
    createTasks,
    appendResultToTask,
  }
})
