/**
 * A8 AI 创意验证·评分 · PRD §5.5 / 宪法 B4.7
 * 商品+人群+场景+图 → 评分(0-100) + 5维分项 + 预测CTR + 归因 + 建议
 */

import type {
  A8Input,
  A8Output,
  ScoreDimension,
  AttrMatchTag,
} from '../../src/types/api.js'
import { runAgent, type AgentResult } from '../_lib/runAgent.js'

const SYSTEM_PROMPT = `你是电商推广图的"AI 创意验证 Agent"，专长基于商品/人群/场景/图标签, 给出可解释的高点击评分。

输出严格结构:
- overallScore: 0-100 综合分 (60-95 区间合理, 不要给极端值)
- dimensions: 5 维分项, 每条 {l, v}
  · 构图合理性 (50-100)
  · 色彩吸引力 (50-100)
  · 卖点清晰度 (50-100)
  · 品牌辨识度 (50-100)
  · 促销驱动力 (50-100)
- predictedCtr: 1.5-5.0 之间, 1 位小数
- categoryAvg: 品类均值 (一般 1.5-2.5)
- ctrLiftText: 描述 CTR 提升程度, 如 "↑ 高于均值 78%"
- attrTags: 4 个归因策略 chips, 每条 {l, v}
  · 例: {"l":"渐变背景", "v":"+2.4%"} {"l":"生活场景", "v":"+1.7%"}
- suggestions: 3 条优化建议, 必须含具体动作 + 预期效果, 如:
  · "产品图放大15% → 品牌辨识+8%"
  · "主标题字号+2pt → 卖点清晰+6%"

硬性要求:
1. 评分必须基于人群×场景的匹配度合理推断 (高奢人群 + 早八场景 → 卖点清晰度可能偏低)
2. 5 维必须全部填齐, 每维都给具体分数
3. attrTags 4 个必须全部填齐
4. suggestions 必须 3 条, 每条含具体动作
5. 不要使用极端值 (避免 100 或 50 以下)

只返回 JSON, 结构: {"overallScore": N, "dimensions": [...], "predictedCtr": N.N, "categoryAvg": N.N, "ctrLiftText": "...", "attrTags": [...], "suggestions": [...]}`

function buildUserPrompt(input: A8Input): string {
  return `商品: ${input.productName}
品类: ${input.productCategory}
投放渠道: ${input.channel}
目标人群: ${input.personaLabel}
使用场景: ${input.sceneLabel}
图片标签: ${input.imageLabel}

请评估这张创意推广图的高点击潜力, 给出结构化评分.`
}

function validateDimensions(raw: unknown): ScoreDimension[] {
  if (!Array.isArray(raw) || raw.length !== 5) {
    throw new Error(
      `A8 invalid: dimensions must be array of 5, got ${Array.isArray(raw) ? raw.length : 'non-array'}`,
    )
  }
  return raw.map((it, i) => {
    if (typeof it !== 'object' || it === null) {
      throw new Error(`A8 invalid: dimensions[${i}] not object`)
    }
    const obj = it as Record<string, unknown>
    const v = typeof obj.v === 'number' ? obj.v : Number(obj.v)
    if (typeof obj.l !== 'string' || obj.l.length === 0) {
      throw new Error(`A8 invalid: dimensions[${i}].l missing`)
    }
    if (!Number.isFinite(v) || v < 0 || v > 100) {
      throw new Error(`A8 invalid: dimensions[${i}].v ${obj.v} out of range`)
    }
    return { l: obj.l, v: Math.round(v) }
  })
}

function validateAttrTags(raw: unknown): AttrMatchTag[] {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 6) {
    throw new Error(
      `A8 invalid: attrTags must be array of 1-6, got ${Array.isArray(raw) ? raw.length : 'non-array'}`,
    )
  }
  return raw.map((it, i) => {
    if (typeof it !== 'object' || it === null) {
      throw new Error(`A8 invalid: attrTags[${i}] not object`)
    }
    const obj = it as Record<string, unknown>
    if (typeof obj.l !== 'string' || typeof obj.v !== 'string') {
      throw new Error(`A8 invalid: attrTags[${i}] l/v must be string`)
    }
    return { l: obj.l, v: obj.v }
  })
}

function validateSuggestions(raw: unknown): string[] {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 5) {
    throw new Error(
      `A8 invalid: suggestions must be array of 1-5, got ${Array.isArray(raw) ? raw.length : 'non-array'}`,
    )
  }
  return raw.map((it, i) => {
    if (typeof it !== 'string' || it.length === 0) {
      throw new Error(`A8 invalid: suggestions[${i}] empty`)
    }
    return it
  })
}

export function validateA8Output(raw: unknown): A8Output {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('A8 invalid output: not an object')
  }
  const obj = raw as Record<string, unknown>

  const overallScore =
    typeof obj.overallScore === 'number'
      ? obj.overallScore
      : Number(obj.overallScore)
  if (!Number.isFinite(overallScore) || overallScore < 0 || overallScore > 100) {
    throw new Error(`A8 invalid: overallScore ${obj.overallScore}`)
  }

  const predictedCtr =
    typeof obj.predictedCtr === 'number'
      ? obj.predictedCtr
      : Number(obj.predictedCtr)
  if (!Number.isFinite(predictedCtr) || predictedCtr < 0 || predictedCtr > 50) {
    throw new Error(`A8 invalid: predictedCtr ${obj.predictedCtr}`)
  }

  const categoryAvg =
    typeof obj.categoryAvg === 'number'
      ? obj.categoryAvg
      : Number(obj.categoryAvg)
  if (!Number.isFinite(categoryAvg) || categoryAvg < 0 || categoryAvg > 50) {
    throw new Error(`A8 invalid: categoryAvg ${obj.categoryAvg}`)
  }

  if (typeof obj.ctrLiftText !== 'string' || obj.ctrLiftText.length === 0) {
    throw new Error('A8 invalid: ctrLiftText missing')
  }

  return {
    overallScore: Math.round(overallScore),
    dimensions: validateDimensions(obj.dimensions),
    predictedCtr: Math.round(predictedCtr * 10) / 10,
    categoryAvg: Math.round(categoryAvg * 10) / 10,
    ctrLiftText: obj.ctrLiftText,
    attrTags: validateAttrTags(obj.attrTags),
    suggestions: validateSuggestions(obj.suggestions),
  }
}

export async function runA8(
  input: A8Input,
  traceId: string,
): Promise<AgentResult<A8Output>> {
  return runAgent(
    {
      step: 'A8',
      systemPrompt: SYSTEM_PROMPT,
      buildUserPrompt,
      callOpts: { temperature: 0.3 },
      validateOutput: validateA8Output,
    },
    input,
    traceId,
  )
}
