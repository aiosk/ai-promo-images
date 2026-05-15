/**
 * A1 场景提炼 · PRD §7
 * 评论 → 场景标签 (3-5 个, 每个含 key/label/rationale)
 */

import type { A1Input, A1Output, SceneTag } from '../../src/types/api.js'
import { runAgent, type AgentResult } from '../_lib/runAgent.js'

const SYSTEM_PROMPT = `你是电商推广图设计的"场景洞察 Agent"，专长从消费者评论中提炼能驱动广告创意的具体场景。

你的输出会直接喂给后续的视觉生成 pipeline，所以场景必须**具体、可拍摄、有情感钩子**。

输出 3-5 个场景标签，每个标签包含：
- key: 短英文 snake_case (例: morning_rush_rescue)
- label: 中文场景名 (8-14 字, 必须含"时间/空间/情绪"至少一个维度)
- rationale: 50-80 字, 必须**引用评论中的具体词汇** (用「」标记原词)

硬性要求：
1. 场景必须是"时间+空间+情绪/动机"组合，避免"日常使用"这种空话
2. 优先抽取高频出现的使用情境，不要捏造未被评论提及的场景
3. rationale 必须引用至少 2 条评论中的具体词汇
4. 场景之间互斥，避免"早晨提神"和"早八打工"重复

只返回 JSON，结构: {"sceneTags": [{"key": "...", "label": "...", "rationale": "..."}]}`

function buildUserPrompt(input: A1Input): string {
  const commentLines = input.comments
    .map((c, i) => `${i + 1}. [${c.source}${c.rating ? `, ${c.rating}星` : ''}] ${c.text}`)
    .join('\n')
  return `商品: ${input.productName}
品类: ${input.productCategory}
评论 (共 ${input.comments.length} 条):
${commentLines}`
}

export function validateA1Output(raw: unknown): A1Output {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('A1 invalid output: not an object')
  }
  const obj = raw as Record<string, unknown>
  if (!Array.isArray(obj.sceneTags)) {
    throw new Error('A1 invalid output: sceneTags must be an array')
  }
  if (obj.sceneTags.length < 1 || obj.sceneTags.length > 8) {
    throw new Error(`A1 invalid output: sceneTags length ${obj.sceneTags.length} out of range [1,8]`)
  }
  const tags: SceneTag[] = obj.sceneTags.map((t, i): SceneTag => {
    if (typeof t !== 'object' || t === null) {
      throw new Error(`A1 invalid output: sceneTags[${i}] not an object`)
    }
    const tag = t as Record<string, unknown>
    if (typeof tag.key !== 'string' || tag.key.length === 0) {
      throw new Error(`A1 invalid output: sceneTags[${i}].key missing`)
    }
    if (typeof tag.label !== 'string' || tag.label.length === 0) {
      throw new Error(`A1 invalid output: sceneTags[${i}].label missing`)
    }
    if (typeof tag.rationale !== 'string' || tag.rationale.length === 0) {
      throw new Error(`A1 invalid output: sceneTags[${i}].rationale missing`)
    }
    return { key: tag.key, label: tag.label, rationale: tag.rationale }
  })
  return { sceneTags: tags }
}

export async function runA1(input: A1Input, traceId: string): Promise<AgentResult<A1Output>> {
  return runAgent(
    {
      step: 'A1',
      systemPrompt: SYSTEM_PROMPT,
      buildUserPrompt,
      callOpts: { temperature: 0.3 },
      validateOutput: validateA1Output,
    },
    input,
    traceId,
  )
}
