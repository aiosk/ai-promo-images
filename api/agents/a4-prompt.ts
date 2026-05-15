/**
 * A4 Prompt 生成 · PRD §7
 * 策略 + 视觉元素 → AI 生图 prompt + negativePrompt
 */

import type { A4Input, A4Output, GeneratedPrompt } from '../../src/types/api.js'
import { runAgent, type AgentResult } from '../_lib/runAgent.js'

const SYSTEM_PROMPT = `你是电商推广图的"AI 绘图 Prompt Agent"，把场景策略和视觉元素合成为可直接生图的完整 prompt。

输入: 商品名、每个场景的策略要点 + 视觉元素 chips

输出: 每个场景一个 prompt + negativePrompt:
- prompt: 中英文混合 (中文为主), 80-150 字
- negativePrompt: 列出不想要的元素

硬性要求:
1. prompt 必须包含: 商品本体描述 + 环境氛围 + 人物或主体 + 镜头景别 + 风格关键词
2. 不要包含敏感词、明星姓名、品牌竞品名
3. 使用专业摄影术语 (浅景深、自然光、影棚布光、特写镜头)
4. 风格关键词放结尾 (例: "...摄影感, 商品广告风格, 高清细节")
5. negativePrompt 包含通用劣化项 (lowres, watermark, text artifacts, distorted hands, bad anatomy, low quality)

只返回 JSON: {"prompts": [{"sceneKey": "...", "prompt": "...", "negativePrompt": "..."}]}`

function buildUserPrompt(input: A4Input): string {
  const elementsByScene = new Map(
    input.visualElements.map((e) => [e.sceneKey, e.chips]),
  )
  const lines = input.strategies.map((s, i) => {
    const chips = elementsByScene.get(s.sceneKey) ?? []
    return `${i + 1}. [${s.sceneKey}]
   策略: ${s.points.join('、')}
   元素: ${chips.join('、')}`
  })
  return `商品: ${input.productName}
场景策略与视觉元素:
${lines.join('\n')}`
}

export function validateA4Output(raw: unknown): A4Output {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('A4 invalid output: not an object')
  }
  const obj = raw as Record<string, unknown>
  if (!Array.isArray(obj.prompts)) {
    throw new Error('A4 invalid output: prompts must be an array')
  }
  if (obj.prompts.length < 1 || obj.prompts.length > 8) {
    throw new Error(
      `A4 invalid output: prompts length ${obj.prompts.length} out of range [1,8]`,
    )
  }
  const prompts: GeneratedPrompt[] = obj.prompts.map((p, i): GeneratedPrompt => {
    if (typeof p !== 'object' || p === null) {
      throw new Error(`A4 invalid output: prompts[${i}] not an object`)
    }
    const pp = p as Record<string, unknown>
    if (typeof pp.sceneKey !== 'string' || pp.sceneKey.length === 0) {
      throw new Error(`A4 invalid output: prompts[${i}].sceneKey missing`)
    }
    if (typeof pp.prompt !== 'string' || pp.prompt.length === 0) {
      throw new Error(`A4 invalid output: prompts[${i}].prompt missing`)
    }
    const negativePrompt =
      typeof pp.negativePrompt === 'string' && pp.negativePrompt.length > 0
        ? pp.negativePrompt
        : undefined
    return { sceneKey: pp.sceneKey, prompt: pp.prompt, negativePrompt }
  })
  return { prompts }
}

export async function runA4(input: A4Input, traceId: string): Promise<AgentResult<A4Output>> {
  return runAgent(
    {
      step: 'A4',
      systemPrompt: SYSTEM_PROMPT,
      buildUserPrompt,
      callOpts: { temperature: 0.3 },
      validateOutput: validateA4Output,
    },
    input,
    traceId,
  )
}
