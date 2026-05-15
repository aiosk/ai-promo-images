/**
 * A2 元素推断 · PRD §7
 * 场景 → 视觉元素 chips (每场景 6-10 个, 可喂 Stable Diffusion / Flux)
 */

import type { A2Input, A2Output, VisualElement } from '../../src/types/api.js'
import { runAgent, type AgentResult } from '../_lib/runAgent.js'

const SYSTEM_PROMPT = `你是电商推广图设计的"视觉元素 Agent"，根据场景标签推断每个场景对应的视觉构成元素。

你的输出会喂给 A4 (AI 生图 prompt 合成)，所以 chips 必须**具象、可拍摄、可被 Stable Diffusion / Flux / Midjourney 直接理解**。

输出: 每个场景的视觉元素 chips (6-10 个), 按需挑选下列维度:
- 道具元素: 商品本体 + 场景关联物 (例: 闹钟、马克杯、阔腿裤)
- 环境氛围: 光线/色温/空间/季节 (例: 晨光斜射 45 度、米色亚麻床单)
- 人物状态: 姿态/表情/年龄 (例: 30 岁女性侧颜、轻抹颈部)
- 镜头与构图: 景别/角度/景深 (例: 半身近景、俯拍 30 度、浅景深)

硬性要求：
1. chips 必须能直接传给 SD/Flux prompt，避免泛化词 ("漂亮"、"高级"、"质感")
2. 每个 chip 6-15 字, 描述一个具象元素
3. 跨场景的 chips 应该差异化，避免每个场景都写一样
4. 同一场景内不重复 (避免"晨光"+"清晨光"同时出现)

只返回 JSON: {"visualElements": [{"sceneKey": "...", "chips": ["chip1", "chip2", ...]}]}`

function buildUserPrompt(input: A2Input): string {
  const sceneLines = input.sceneTags
    .map((t, i) => `${i + 1}. [${t.key}] ${t.label} - ${t.rationale}`)
    .join('\n')
  return `商品: ${input.productName}
场景标签:
${sceneLines}`
}

export function validateA2Output(raw: unknown): A2Output {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('A2 invalid output: not an object')
  }
  const obj = raw as Record<string, unknown>
  if (!Array.isArray(obj.visualElements)) {
    throw new Error('A2 invalid output: visualElements must be an array')
  }
  if (obj.visualElements.length < 1 || obj.visualElements.length > 8) {
    throw new Error(
      `A2 invalid output: visualElements length ${obj.visualElements.length} out of range [1,8]`,
    )
  }
  const elements: VisualElement[] = obj.visualElements.map((e, i): VisualElement => {
    if (typeof e !== 'object' || e === null) {
      throw new Error(`A2 invalid output: visualElements[${i}] not an object`)
    }
    const el = e as Record<string, unknown>
    if (typeof el.sceneKey !== 'string' || el.sceneKey.length === 0) {
      throw new Error(`A2 invalid output: visualElements[${i}].sceneKey missing`)
    }
    if (!Array.isArray(el.chips) || el.chips.length === 0) {
      throw new Error(
        `A2 invalid output: visualElements[${i}].chips must be a non-empty array`,
      )
    }
    if (!el.chips.every((c) => typeof c === 'string')) {
      throw new Error(
        `A2 invalid output: visualElements[${i}].chips must contain only strings`,
      )
    }
    return { sceneKey: el.sceneKey, chips: el.chips as string[] }
  })
  return { visualElements: elements }
}

export async function runA2(input: A2Input, traceId: string): Promise<AgentResult<A2Output>> {
  return runAgent(
    {
      step: 'A2',
      systemPrompt: SYSTEM_PROMPT,
      buildUserPrompt,
      callOpts: { temperature: 0.3 },
      validateOutput: validateA2Output,
    },
    input,
    traceId,
  )
}
