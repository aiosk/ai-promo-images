/**
 * A3 策略生成 · PRD §7
 * 场景 + 品牌调性 → 营销策略要点 (每场景 4-6 条)
 */

import type { A3Input, A3Output, Strategy } from '../../src/types/api.js'
import { runAgent, type AgentResult } from '../_lib/runAgent.js'

const SYSTEM_PROMPT = `你是电商推广图的"营销策略 Agent"，把场景洞察转译为可执行的素材策略要点。

输入: 商品名、投放渠道 (直通车/引力魔方/万相台/直播间)、品牌调性、场景标签

输出: 每个场景的 4-6 条策略要点，按需涵盖下列维度:
- 视觉传达策略 (素材风格/色彩/构图)
- 卖点表达策略 (主打卖点/促销机制)
- 情绪共鸣策略 (击中用户在该场景下的情绪)
- 渠道适配策略 (针对具体渠道的呈现方式)

硬性要求:
1. 每条策略 8-25 字, 必须是可执行的指令 (建议用谓语动词开头)
2. 避免泛化 ("提升点击率")，必须具体 ("主图右上角放限时倒计时角标")
3. 风格契合品牌调性 (例: 雅诗兰黛=优雅奢宠, Nike=运动锐意, 三顿半=潮流社交)
4. 策略之间互斥，不重复表达同一件事

只返回 JSON: {"strategies": [{"sceneKey": "...", "points": ["...", "..."]}]}`

function buildUserPrompt(input: A3Input): string {
  const sceneLines = input.sceneTags
    .map((t, i) => `${i + 1}. [${t.key}] ${t.label} - ${t.rationale}`)
    .join('\n')
  return `商品: ${input.productName}
投放渠道: ${input.channel}
品牌调性: ${input.brandTone}
场景标签:
${sceneLines}`
}

export function validateA3Output(raw: unknown): A3Output {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('A3 invalid output: not an object')
  }
  const obj = raw as Record<string, unknown>
  if (!Array.isArray(obj.strategies)) {
    throw new Error('A3 invalid output: strategies must be an array')
  }
  if (obj.strategies.length < 1 || obj.strategies.length > 8) {
    throw new Error(
      `A3 invalid output: strategies length ${obj.strategies.length} out of range [1,8]`,
    )
  }
  const strategies: Strategy[] = obj.strategies.map((s, i): Strategy => {
    if (typeof s !== 'object' || s === null) {
      throw new Error(`A3 invalid output: strategies[${i}] not an object`)
    }
    const st = s as Record<string, unknown>
    if (typeof st.sceneKey !== 'string' || st.sceneKey.length === 0) {
      throw new Error(`A3 invalid output: strategies[${i}].sceneKey missing`)
    }
    if (!Array.isArray(st.points) || st.points.length === 0) {
      throw new Error(
        `A3 invalid output: strategies[${i}].points must be a non-empty array`,
      )
    }
    if (!st.points.every((p) => typeof p === 'string')) {
      throw new Error(
        `A3 invalid output: strategies[${i}].points must contain only strings`,
      )
    }
    return { sceneKey: st.sceneKey, points: st.points as string[] }
  })
  return { strategies }
}

export async function runA3(input: A3Input, traceId: string): Promise<AgentResult<A3Output>> {
  return runAgent(
    {
      step: 'A3',
      systemPrompt: SYSTEM_PROMPT,
      buildUserPrompt,
      callOpts: { temperature: 0.3 },
      validateOutput: validateA3Output,
    },
    input,
    traceId,
  )
}
