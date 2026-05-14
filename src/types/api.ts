/**
 * Agent API 类型 · 对应 CLAUDE.md M6.3 / PRD §7
 * W4 范围: A1-A5 (W7+ 扩 A6-A8)
 */

import type { TraceEntry } from './trace'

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
