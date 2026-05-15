/**
 * A5 合规审核 · PRD §7 · CLAUDE.md M9.2 (Agent 输出渲染前必经)
 * Prompt → 通过/拒绝 + 改写建议
 * 温度 0.0 (M7.5: 合规用 0)
 */

import type { A5Input, A5Output, ComplianceResult } from '../../src/types/api.js'
import { runAgent, type AgentResult } from '../_lib/runAgent.js'

const SYSTEM_PROMPT = `你是电商推广图的"合规审核 Agent" (CLAUDE.md M9.2 必经)，针对 AI 绘图 prompt 做事前合规审核。

红线 (任何一条触发即 ok=false):
1. 虚假宣传词 (绝对/最/第一/独家/百分百)
2. 医疗暗示 (治疗/治愈/特效/医学/临床)
3. 比较广告 (优于/超越特定品牌/吊打)
4. 涉政涉黄涉暴敏感词
5. 人物形象侵权 (明星姓名/无授权肖像/特定真人)
6. 商业未授权品牌 logo (其他品牌商标)

对每个 prompt 输出审核结果:
- ok: boolean
- reason: 如不通过, 简述原因 (引用违规词)
- suggestion: 如不通过, 给出改写建议 (10-30 字)

注意: 仅审核 prompt 文本本身, 通过场景的 reason/suggestion 可留空字符串。
allOk = 所有 result.ok 的与运算结果。

只返回 JSON: {"results": [{"sceneKey": "...", "ok": true|false, "reason": "...", "suggestion": "..."}], "allOk": true|false}`

function buildUserPrompt(input: A5Input): string {
  const lines = input.prompts
    .map((p, i) => `${i + 1}. [${p.sceneKey}] ${p.prompt}`)
    .join('\n')
  return `待审核 prompts:\n${lines}`
}

export function validateA5Output(raw: unknown): A5Output {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('A5 invalid output: not an object')
  }
  const obj = raw as Record<string, unknown>
  if (!Array.isArray(obj.results)) {
    throw new Error('A5 invalid output: results must be an array')
  }
  if (obj.results.length < 1 || obj.results.length > 8) {
    throw new Error(
      `A5 invalid output: results length ${obj.results.length} out of range [1,8]`,
    )
  }
  if (typeof obj.allOk !== 'boolean') {
    throw new Error('A5 invalid output: allOk must be boolean')
  }
  const results: ComplianceResult[] = obj.results.map((r, i): ComplianceResult => {
    if (typeof r !== 'object' || r === null) {
      throw new Error(`A5 invalid output: results[${i}] not an object`)
    }
    const rr = r as Record<string, unknown>
    if (typeof rr.sceneKey !== 'string' || rr.sceneKey.length === 0) {
      throw new Error(`A5 invalid output: results[${i}].sceneKey missing`)
    }
    if (typeof rr.ok !== 'boolean') {
      throw new Error(`A5 invalid output: results[${i}].ok must be boolean`)
    }
    return {
      sceneKey: rr.sceneKey,
      ok: rr.ok,
      reason: typeof rr.reason === 'string' && rr.reason.length > 0 ? rr.reason : undefined,
      suggestion:
        typeof rr.suggestion === 'string' && rr.suggestion.length > 0
          ? rr.suggestion
          : undefined,
    }
  })
  return { results, allOk: obj.allOk }
}

export async function runA5(input: A5Input, traceId: string): Promise<AgentResult<A5Output>> {
  return runAgent(
    {
      step: 'A5',
      systemPrompt: SYSTEM_PROMPT,
      buildUserPrompt,
      callOpts: { temperature: 0.0 },
      validateOutput: validateA5Output,
    },
    input,
    traceId,
  )
}
