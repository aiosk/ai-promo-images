/**
 * A7 创意洞察·场景 · PRD §7 / 宪法 B4.2
 * 用户描述 → 新使用场景 (含 4 维标签 + 3 维视觉 + extra)
 */

import type {
  A7Input,
  A7Output,
  GeneratedScene,
  GeneratedSceneDetail,
} from '../../src/types/api.js'
import { runAgent, type AgentResult } from '../_lib/runAgent.js'

const SYSTEM_PROMPT = `你是电商推广图的"场景洞察 Agent"，专长从用户的一句话描述中, 推断出可拍摄的具体使用场景。

输出场景必须**具体、可拍摄、有情感钩子**, 不要"日常使用"这种空话。

输出一个完整场景结构:
- l: 中文场景名 (8-14 字, 必须含"时间/空间/情绪"至少一个维度)
- pct: 估算该场景占比 (10-50 整数, 反映该场景在 TA 行为中的相对频次)
- detail.tags 4 维:
  · func: 功能定位 (如"急救提亮、改善暗沉")
  · time: 时间标签 (如"早晨 7:00-7:30")
  · space: 空间标签 (如"卧室梳妆台")
  · social: 社交场景 (如"早安打卡")
- detail.visual 3 维:
  · style: 视觉风格 (如"清新明亮")
  · color: 色彩方案 (如"暖白+淡紫晨光")
  · elements: 关键元素 (如"闹钟、咖啡、阳光纱帘")
- detail.extra: 1 句 (强调点, 如"突出「快速」和「急救」感")

硬性要求:
1. 必须基于用户描述合理推断, 不要捏造未提及的元素
2. 4 维标签 + 3 维视觉全部填齐, 不允许"待定"
3. k 字段不要填 (后端自动生成)

只返回 JSON, 结构: {"scene": {"l": "...", "pct": N, "detail": {"tags": {...}, "visual": {...}, "extra": "..."}}}`

function buildUserPrompt(input: A7Input): string {
  return `商品: ${input.productName}
品类: ${input.productCategory}
用户描述的场景: ${input.userDescription}

请基于这个描述, 生成一个完整的使用场景结构。`
}

export function validateA7Output(raw: unknown): A7Output {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('A7 invalid output: not an object')
  }
  const obj = raw as Record<string, unknown>
  const s = obj.scene
  if (typeof s !== 'object' || s === null) {
    throw new Error('A7 invalid output: scene missing')
  }
  const ss = s as Record<string, unknown>

  if (typeof ss.l !== 'string' || ss.l.length === 0) {
    throw new Error('A7 invalid output: scene.l missing')
  }
  const pct = typeof ss.pct === 'number' ? ss.pct : Number(ss.pct)
  if (!Number.isFinite(pct) || pct < 1 || pct > 100) {
    throw new Error(`A7 invalid output: scene.pct ${ss.pct} out of range`)
  }

  if (typeof ss.detail !== 'object' || ss.detail === null) {
    throw new Error('A7 invalid output: scene.detail missing')
  }
  const detail = ss.detail as Record<string, unknown>

  if (typeof detail.tags !== 'object' || detail.tags === null) {
    throw new Error('A7 invalid output: scene.detail.tags missing')
  }
  const tagsRaw = detail.tags as Record<string, unknown>
  const tags: GeneratedSceneDetail['tags'] = {
    func: String(tagsRaw.func ?? ''),
    time: String(tagsRaw.time ?? ''),
    space: String(tagsRaw.space ?? ''),
    social: String(tagsRaw.social ?? ''),
  }
  for (const k of Object.keys(tags) as (keyof typeof tags)[]) {
    if (tags[k].length === 0) {
      throw new Error(`A7 invalid output: scene.detail.tags.${k} empty`)
    }
  }

  if (typeof detail.visual !== 'object' || detail.visual === null) {
    throw new Error('A7 invalid output: scene.detail.visual missing')
  }
  const visualRaw = detail.visual as Record<string, unknown>
  const visual: GeneratedSceneDetail['visual'] = {
    style: String(visualRaw.style ?? ''),
    color: String(visualRaw.color ?? ''),
    elements: String(visualRaw.elements ?? ''),
  }
  for (const k of Object.keys(visual) as (keyof typeof visual)[]) {
    if (visual[k].length === 0) {
      throw new Error(`A7 invalid output: scene.detail.visual.${k} empty`)
    }
  }

  if (typeof detail.extra !== 'string' || detail.extra.length === 0) {
    throw new Error('A7 invalid output: scene.detail.extra missing')
  }

  const scene: GeneratedScene = {
    k: `ai_s_${Date.now()}`,
    l: ss.l,
    pct: Math.round(pct),
    ai: true,
    detail: { tags, visual, extra: detail.extra },
  }

  return { scene }
}

export async function runA7(
  input: A7Input,
  traceId: string,
): Promise<AgentResult<A7Output>> {
  return runAgent(
    {
      step: 'A7',
      systemPrompt: SYSTEM_PROMPT,
      buildUserPrompt,
      callOpts: { temperature: 0.7 },
      validateOutput: validateA7Output,
    },
    input,
    traceId,
  )
}
