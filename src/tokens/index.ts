/**
 * Design Tokens · 应用层访问入口
 * 详见 DESIGN.md §2 + CLAUDE.md §4
 *
 * 优先用 Tailwind class (tailwind.config.ts 已映射)
 * 仅在 JS 动态计算时引用本文件
 */

import primitive from './primitive.json'
import semantic from './semantic.json'
import component from './component.json'

/**
 * 解析 DTCG 引用 (如 "{color.purple.50}" → 实际值)
 * POC 实现, 仅支持单层引用解析
 */
function resolveRef(value: string, root: Record<string, unknown>): string {
  if (!value.startsWith('{') || !value.endsWith('}')) return value
  const path = value.slice(1, -1).split('.')
  let cur: unknown = root
  for (const key of path) {
    if (typeof cur === 'object' && cur !== null && key in cur) {
      cur = (cur as Record<string, unknown>)[key]
    } else {
      return value
    }
  }
  if (typeof cur === 'object' && cur !== null && '$value' in cur) {
    return (cur as { $value: string }).$value
  }
  return value
}

function flatten(
  obj: Record<string, unknown>,
  prefix = '',
  root: Record<string, unknown> = obj,
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith('$')) continue
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (typeof val === 'object' && val !== null) {
      if ('$value' in val) {
        out[fullKey] = resolveRef((val as { $value: string }).$value, root)
      } else {
        Object.assign(out, flatten(val as Record<string, unknown>, fullKey, root))
      }
    }
  }
  return out
}

const merged = { ...primitive, ...semantic, ...component }
export const tokens = flatten(merged as Record<string, unknown>, '', merged as Record<string, unknown>)

/** 便捷访问 (常用) */
export const colors = {
  brandPrimary: tokens['brand.primary'],
  textPrimary: tokens['text.primary'],
  textSecondary: tokens['text.secondary'],
  surfacePage: tokens['surface.page'],
  surfaceModal: tokens['surface.modal'],
} as const
