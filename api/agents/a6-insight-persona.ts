/**
 * A6 创意洞察·人群 · PRD §7 / 宪法 B4.1
 * 用户描述 → 新 TA 细分人群 (含画像+心智策略)
 *
 * 输入: 商品 + 用户对人群的描述 (如 "35+ 关注抗老的高消费女性")
 * 输出: 完整 ProPersona 结构 (复用 a1 输出格式约束)
 */

import type {
  A6Input,
  A6Output,
  GeneratedPersona,
  GeneratedProfile,
  GeneratedStrategy,
} from '../../src/types/api.js'
import { runAgent, type AgentResult } from '../_lib/runAgent.js'

const SYSTEM_PROMPT = `你是电商推广图的"人群洞察 Agent"，专长从用户的一句话描述中, 推断出可直接用于广告创意的 TA 细分人群画像。

输出一个完整人群结构, 包含:
- l: 中文人群标签 (6-10 字, 必须有差异化, 不能像"都市精致女性"这种通用词)
- share: 估算占比 (5-30 之间整数, 反映该人群在商品 TA 中的相对规模)
- profile: 6 维基本属性, 每条结构必须为 {"l": "维度名", "v": "具体值"} 对象 (严格 JSON 数组, 不要扁平 key)
  · {"l":"性别", "v":"女" 或 "男" 或 "男女均衡"}
  · {"l":"年龄", "v":"25-32" 这类区间}
  · {"l":"消费力", "v":"¥8K-15K" 这类月入区间}
  · {"l":"城市", "v":"一线/新一线/二线/全线" 等}
  · {"l":"ARPU", "v":"¥580" 这类客单价}
  · {"l":"复购", "v":"38%" 这类百分比}
- strategy: 5 维心智&素材策略, 每条结构必须为 {"l": "维度名", "v": "洞察", "mat": "素材建议"}
  · 核心卖点: 该人群最在意的产品价值 + 对应素材
  · 视觉调性: 视觉风格关键词 + 色彩元素
  · 信任锚点: 该人群更信什么 (KOL/成分/品牌等) + 对应素材
  · 情绪驱动: 购买动机背后的情感 + 场景素材
  · 促销偏好: 该人群响应什么类型促销 + 对应素材

硬性要求:
1. 必须基于用户描述合理推断, 不要捏造与描述无关的人群特征
2. profile 6 维全部填齐, 不允许"待定/未知"
3. strategy 5 维全部填齐, mat 字段必须给具体素材建议
4. 不要复用已有人群的描述 (如不要写"参考都市精致女性...")
5. k 字段不要填 (后端自动生成)

只返回 JSON, 结构: {"persona": {"l": "...", "share": N, "profile": [...], "strategy": [...]}}`

function buildUserPrompt(input: A6Input): string {
  return `商品: ${input.productName}
品类: ${input.productCategory}
用户描述的人群: ${input.userDescription}

请基于这个描述, 生成一个完整的 TA 细分人群结构。`
}

/**
 * 容错抽取 l/v 字段, 兼容 DeepSeek 偶发别名:
 *   {l,v} | {label,value} | {dim,val} | {key,value} | {name,value} | {k,v}
 * 归一化后内部仍只用 {l, v}, 不影响下游类型.
 */
function pickLV(
  obj: Record<string, unknown>,
): { l: string; v: string } | null {
  const lKey = ['l', 'label', 'dim', 'key', 'name', 'k'].find(
    (k) => typeof obj[k] === 'string' && (obj[k] as string).length > 0,
  )
  const vKey = ['v', 'value', 'val'].find(
    (k) => typeof obj[k] === 'string' && (obj[k] as string).length > 0,
  )
  if (!lKey || !vKey) return null
  return { l: obj[lKey] as string, v: obj[vKey] as string }
}

function pickMat(obj: Record<string, unknown>): string | null {
  const matKey = ['mat', 'material', 'asset', '素材'].find(
    (k) => typeof obj[k] === 'string' && (obj[k] as string).length > 0,
  )
  return matKey ? (obj[matKey] as string) : null
}

export function validateA6Output(raw: unknown): A6Output {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('A6 invalid output: not an object')
  }
  const obj = raw as Record<string, unknown>
  const p = obj.persona
  if (typeof p !== 'object' || p === null) {
    throw new Error('A6 invalid output: persona missing')
  }
  const pp = p as Record<string, unknown>

  if (typeof pp.l !== 'string' || pp.l.length === 0) {
    throw new Error('A6 invalid output: persona.l missing')
  }
  const share = typeof pp.share === 'number' ? pp.share : Number(pp.share)
  if (!Number.isFinite(share) || share < 1 || share > 100) {
    throw new Error(`A6 invalid output: persona.share ${pp.share} out of range`)
  }
  if (!Array.isArray(pp.profile) || pp.profile.length !== 6) {
    throw new Error(
      `A6 invalid output: profile must be array of 6, got ${
        Array.isArray(pp.profile) ? pp.profile.length : 'non-array'
      }`,
    )
  }
  if (!Array.isArray(pp.strategy) || pp.strategy.length !== 5) {
    throw new Error(
      `A6 invalid output: strategy must be array of 5, got ${
        Array.isArray(pp.strategy) ? pp.strategy.length : 'non-array'
      }`,
    )
  }

  const profile: GeneratedProfile[] = pp.profile.map((it, i) => {
    if (typeof it !== 'object' || it === null) {
      throw new Error(`A6 invalid output: profile[${i}] not object`)
    }
    const lv = pickLV(it as Record<string, unknown>)
    if (!lv) {
      throw new Error(
        `A6 invalid output: profile[${i}] l/v missing (got keys: ${Object.keys(it as object).join(',')})`,
      )
    }
    return lv
  })

  const strategy: GeneratedStrategy[] = pp.strategy.map((it, i) => {
    if (typeof it !== 'object' || it === null) {
      throw new Error(`A6 invalid output: strategy[${i}] not object`)
    }
    const obj = it as Record<string, unknown>
    const lv = pickLV(obj)
    const mat = pickMat(obj)
    if (!lv || !mat) {
      throw new Error(
        `A6 invalid output: strategy[${i}] l/v/mat missing (got keys: ${Object.keys(obj).join(',')})`,
      )
    }
    return { l: lv.l, v: lv.v, mat }
  })

  const persona: GeneratedPersona = {
    k: `ai_${Date.now()}`,
    l: pp.l,
    share: Math.round(share),
    ai: true,
    profile,
    strategy,
  }

  return { persona }
}

export async function runA6(
  input: A6Input,
  traceId: string,
): Promise<AgentResult<A6Output>> {
  return runAgent(
    {
      step: 'A6',
      systemPrompt: SYSTEM_PROMPT,
      buildUserPrompt,
      callOpts: { temperature: 0.7 }, // 创意类温度略高
      validateOutput: validateA6Output,
    },
    input,
    traceId,
  )
}
