/**
 * XSS 转义 · CLAUDE.md M9.1 / M9.2
 * Agent 输出渲染前必经此处
 */

const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '/': '&#x2F;',
}

export function escapeHtml(input: string): string {
  return input.replace(/[&<>"'/]/g, (ch) => ESCAPE_MAP[ch])
}
