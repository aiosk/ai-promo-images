/**
 * Agent API 类型 · 对应 CLAUDE.md M6.3 / PRD §7
 * W4 范围: A1-A5 (W7+ 扩 A6-A8)
 */

import type { TraceEntry } from './trace.js'

export interface VocComment {
  id: string
  productId: string
  source: 'detail' | 'qna' | 'live' | 'xhs'
  rating: number | null
  text: string
  date: string
}

export interface SceneTag {
  key: string
  label: string
  rationale: string
}

export interface VisualElement {
  sceneKey: string
  chips: string[]
}

export interface Strategy {
  sceneKey: string
  points: string[]
}

export interface GeneratedPrompt {
  sceneKey: string
  prompt: string
  negativePrompt?: string
}

export interface ComplianceResult {
  sceneKey: string
  ok: boolean
  reason?: string
  suggestion?: string
}

export interface A1Input {
  productName: string
  productCategory: string
  comments: VocComment[]
}
export interface A1Output {
  sceneTags: SceneTag[]
}

export interface A2Input {
  productName: string
  sceneTags: SceneTag[]
}
export interface A2Output {
  visualElements: VisualElement[]
}

export interface A3Input {
  productName: string
  channel: string
  brandTone: string
  sceneTags: SceneTag[]
}
export interface A3Output {
  strategies: Strategy[]
}

export interface A4Input {
  productName: string
  strategies: Strategy[]
  visualElements: VisualElement[]
}
export interface A4Output {
  prompts: GeneratedPrompt[]
}

export interface A5Input {
  prompts: GeneratedPrompt[]
}
export interface A5Output {
  results: ComplianceResult[]
  allOk: boolean
}

export interface PipelineInput {
  productId: string
  productName: string
  productCategory: string
  channel: string
  basePersonas: string[]
  proPersonas: string[]
  scenes: string[]
  comments: VocComment[]
  brandTone?: string
  traceId?: string
}

export interface PipelineOutput {
  traceId: string
  sceneTags: SceneTag[]
  visualElements: VisualElement[]
  strategies: Strategy[]
  prompts: GeneratedPrompt[]
  compliance: ComplianceResult[]
  complianceOk: boolean
  traces: TraceEntry[]
}

export interface PipelineError {
  traceId: string
  failedStep: TraceEntry['step']
  message: string
  traces: TraceEntry[]
}

// W7+ AI 创意洞察 · 人群 (A6)
export interface GeneratedProfile {
  l: string
  v: string
}

export interface GeneratedStrategy {
  l: string
  v: string
  mat: string
}

export interface GeneratedPersona {
  k: string
  l: string
  share: number
  ai: true
  profile: GeneratedProfile[]
  strategy: GeneratedStrategy[]
}

export interface A6Input {
  productName: string
  productCategory: string
  userDescription: string
}

export interface A6Output {
  persona: GeneratedPersona
}

export interface InsightPersonaInput {
  productName: string
  productCategory: string
  description: string
  traceId?: string
}

export interface InsightPersonaOutput {
  traceId: string
  persona: GeneratedPersona
  trace: TraceEntry
}

export interface InsightPersonaError {
  traceId: string
  failedStep: TraceEntry['step']
  message: string
  trace?: TraceEntry
}

// W7+ AI 创意洞察 · 场景 (A7)
export interface GeneratedSceneDetail {
  tags: { func: string; time: string; space: string; social: string }
  visual: { style: string; color: string; elements: string }
  extra: string
}

export interface GeneratedScene {
  k: string
  l: string
  pct: number
  ai: true
  detail: GeneratedSceneDetail
}

export interface A7Input {
  productName: string
  productCategory: string
  userDescription: string
}

export interface A7Output {
  scene: GeneratedScene
}

export interface InsightSceneInput {
  productName: string
  productCategory: string
  description: string
  traceId?: string
}

export interface InsightSceneOutput {
  traceId: string
  scene: GeneratedScene
  trace: TraceEntry
}

export interface InsightSceneError {
  traceId: string
  failedStep: TraceEntry['step']
  message: string
  trace?: TraceEntry
}

// W7+ AI 创意验证·评分 (A8, 宪法 B4.7)
export interface ScoreDimension {
  l: string // "构图合理性"
  v: number // 0-100
  c?: string // 色阶 token name, 可选
}

export interface AttrMatchTag {
  l: string
  v: string
}

export interface A8Input {
  productName: string
  productCategory: string
  channel: string
  personaLabel: string
  sceneLabel: string
  imageLabel: string
}

export interface A8Output {
  overallScore: number // 0-100
  dimensions: ScoreDimension[] // 5 维
  predictedCtr: number // 如 3.2
  categoryAvg: number // 如 1.8
  ctrLiftText: string // "↑ 高于均值 78%"
  attrTags: AttrMatchTag[] // 归因策略匹配
  suggestions: string[] // 3 条优化建议
}

export interface ValidationScoreInput {
  productName: string
  productCategory: string
  channel: string
  personaLabel: string
  sceneLabel: string
  imageLabel: string
  traceId?: string
}

export interface ValidationScoreOutput {
  traceId: string
  result: A8Output
  trace: TraceEntry
}

export interface ValidationScoreError {
  traceId: string
  failedStep: TraceEntry['step']
  message: string
  trace?: TraceEntry
}
