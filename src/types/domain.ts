/**
 * 领域类型定义
 * 对应 PRD v3 §6 数据模型
 */

export interface Product {
  id: string
  name: string
  thumb: string
  cat: string
}

export interface Channel {
  k: string
  l: string
  icon: string
}

export interface BasePersona {
  k: string
  l: string
}

export interface ProfileItem {
  l: string
  v: string
}

export interface StrategyItem {
  l: string
  v: string
  mat: string
}

export interface ProPersona {
  k: string
  l: string
  share: number
  ai?: boolean
  highPotential?: boolean
  profile: ProfileItem[]
  strategy: StrategyItem[]
}

export interface SceneSubDetail {
  tags: {
    func: string
    time: string
    space: string
    social: string
  }
  visual: {
    style: string
    color: string
    elements: string
  }
  extra: string
}

export interface SceneSub {
  k: string
  l: string
  pct: number
  ai?: boolean
  detail: SceneSubDetail
}

export interface SceneGroup {
  key: string
  title: string
  subs: SceneSub[]
}

export type WizardStep = 'input' | 'persona' | 'scene'

export interface WizardStepMeta {
  key: WizardStep
  label: string
  routePath: string
}
