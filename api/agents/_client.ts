/**
 * DeepSeek 客户端 · CLAUDE.md M7.5
 * 仅服务端调用 · 30s 超时 · 失败重试 1 次 (1s backoff) · 强制 JSON 输出
 */

import OpenAI from 'openai'

export const config = {
  timeoutMs: 30_000,
  maxRetries: 1,
  retryBackoffMs: 1000,
  defaultModel: 'deepseek-chat',
  defaultMaxTokens: 2048,
}

let _client: OpenAI | null = null

function getClient(): OpenAI {
  if (_client) return _client
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    throw new Error('DEEPSEEK_API_KEY missing in process.env')
  }
  _client = new OpenAI({
    apiKey,
    baseURL: process.env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com/v1',
    timeout: config.timeoutMs,
  })
  return _client
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface CallOpts {
  temperature: number
  maxTokens?: number
  model?: string
}

export async function callDeepSeekJSON<T = unknown>(
  messages: ChatMessage[],
  opts: CallOpts,
): Promise<T> {
  const params = {
    model: opts.model ?? config.defaultModel,
    messages,
    temperature: opts.temperature,
    max_tokens: opts.maxTokens ?? config.defaultMaxTokens,
    response_format: { type: 'json_object' as const },
  }

  let lastError: Error | null = null
  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    if (attempt > 0) {
      await new Promise((r) => setTimeout(r, config.retryBackoffMs))
    }
    try {
      const resp = await getClient().chat.completions.create(params)
      const content = resp.choices[0]?.message?.content
      if (!content) {
        throw new Error('DeepSeek returned empty content')
      }
      return JSON.parse(content) as T
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e))
    }
  }
  throw lastError ?? new Error('DeepSeek call failed (unknown)')
}

export function __resetClient(): void {
  _client = null
}
