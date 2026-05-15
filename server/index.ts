/**
 * ECS Server · 零依赖 Vercel handler → Node 原生 http 适配层
 * 仅 Node 22 内置模块 (CLAUDE.md M2.1 + R13.17)
 *
 * 启动: PORT=3000 node server-dist/server/index.js
 * 验证: curl http://localhost:3000/health
 */
import http from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'

import pipelineHandler from '../api/agents/pipeline.js'
import insightPersonaHandler from '../api/agents/insight-persona.js'
import insightSceneHandler from '../api/agents/insight-scene.js'
import validationScoreHandler from '../api/agents/validation-score.js'

const PORT = Number(process.env.PORT ?? 3000)
const MAX_BODY_BYTES = 1_000_000 // 1MB, 同 Vercel Functions 默认上限

type VercelLikeHandler = (req: unknown, res: unknown) => Promise<void> | void

const routes: Record<string, VercelLikeHandler> = {
  '/api/agents/pipeline': pipelineHandler as VercelLikeHandler,
  '/api/agents/insight-persona': insightPersonaHandler as VercelLikeHandler,
  '/api/agents/insight-scene': insightSceneHandler as VercelLikeHandler,
  '/api/agents/validation-score': validationScoreHandler as VercelLikeHandler,
}

function parseJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (!['POST', 'PUT', 'PATCH'].includes(req.method ?? '')) {
      resolve(undefined)
      return
    }
    let data = ''
    let size = 0
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Body too large'))
        req.destroy()
        return
      }
      data += chunk.toString('utf-8')
    })
    req.on('end', () => {
      if (!data) {
        resolve(undefined)
        return
      }
      try {
        resolve(JSON.parse(data))
      } catch {
        reject(new Error('Invalid JSON body'))
      }
    })
    req.on('error', reject)
  })
}

interface VercelResponseLike extends ServerResponse {
  status: (code: number) => VercelResponseLike
  json: (obj: unknown) => VercelResponseLike
  send: (data: unknown) => VercelResponseLike
}

function wrapResponse(nodeRes: ServerResponse): VercelResponseLike {
  const res = nodeRes as VercelResponseLike
  res.status = (code: number) => {
    nodeRes.statusCode = code
    return res
  }
  res.json = (obj: unknown) => {
    if (!nodeRes.hasHeader('Content-Type')) {
      nodeRes.setHeader('Content-Type', 'application/json; charset=utf-8')
    }
    nodeRes.end(JSON.stringify(obj))
    return res
  }
  res.send = (data: unknown) => {
    if (typeof data === 'string') {
      nodeRes.end(data)
    } else {
      if (!nodeRes.hasHeader('Content-Type')) {
        nodeRes.setHeader('Content-Type', 'application/json; charset=utf-8')
      }
      nodeRes.end(JSON.stringify(data))
    }
    return res
  }
  return res
}

const server = http.createServer(async (nodeReq, nodeRes) => {
  // CORS: ECS 与前端同源时其实不需要, 但开发或 LAN 跨域时方便
  const origin = (nodeReq.headers.origin as string | undefined) ?? '*'
  nodeRes.setHeader('Access-Control-Allow-Origin', origin)
  nodeRes.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  nodeRes.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type,Authorization',
  )
  nodeRes.setHeader('Vary', 'Origin')
  if (nodeReq.method === 'OPTIONS') {
    nodeRes.statusCode = 204
    nodeRes.end()
    return
  }

  // 健康检查 (nginx upstream check + 自检)
  if (nodeReq.url === '/health' || nodeReq.url === '/api/health') {
    nodeRes.statusCode = 200
    nodeRes.setHeader('Content-Type', 'application/json')
    nodeRes.end(JSON.stringify({ ok: true, ts: Date.now() }))
    return
  }

  const url = new URL(nodeReq.url ?? '/', 'http://x')
  const handler = routes[url.pathname]
  if (!handler) {
    nodeRes.statusCode = 404
    nodeRes.setHeader('Content-Type', 'application/json')
    nodeRes.end(JSON.stringify({ error: `Not found: ${url.pathname}` }))
    return
  }

  try {
    const body = await parseJsonBody(nodeReq)
    const reqWithBody = nodeReq as IncomingMessage & {
      body?: unknown
      query?: Record<string, string>
    }
    reqWithBody.body = body
    reqWithBody.query = Object.fromEntries(url.searchParams)
    await handler(reqWithBody, wrapResponse(nodeRes))
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    if (!nodeRes.headersSent) {
      nodeRes.statusCode = 500
      nodeRes.setHeader('Content-Type', 'application/json')
      nodeRes.end(JSON.stringify({ error: message }))
    }
  }
})

server.listen(PORT, () => {
  console.log(`[server] listening on :${PORT}`)
  console.log(`[server] routes: ${Object.keys(routes).join(', ')}`)
})

const shutdown = (signal: string) => {
  console.log(`[server] ${signal} received, closing`)
  server.close(() => process.exit(0))
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
