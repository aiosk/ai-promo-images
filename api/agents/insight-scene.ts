/**
 * Insight Scene Handler · POST /api/agents/insight-scene
 * 对应 PRD §7 A7 / 宪法 B4.2
 */

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { generateTraceId } from '../_lib/nanoid.js'
import { AgentError } from '../_lib/runAgent.js'
import { runA7 } from './a7-insight-scene.js'
import type {
  InsightSceneInput,
  InsightSceneOutput,
  InsightSceneError,
} from '../../src/types/api.js'

export async function runInsightScene(
  input: InsightSceneInput,
): Promise<InsightSceneOutput> {
  const traceId = input.traceId ?? generateTraceId()
  try {
    const a7 = await runA7(
      {
        productName: input.productName,
        productCategory: input.productCategory,
        userDescription: input.description,
      },
      traceId,
    )
    return {
      traceId,
      scene: a7.output.scene,
      trace: a7.trace,
    }
  } catch (e) {
    if (e instanceof AgentError) {
      const err: InsightSceneError = {
        traceId,
        failedStep: e.trace.step,
        message: e.message,
        trace: e.trace,
      }
      throw err
    }
    throw e
  }
}

function isInsightError(e: unknown): e is InsightSceneError {
  return (
    typeof e === 'object' && e !== null && 'failedStep' in e && 'message' in e
  )
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }
  try {
    const body = req.body as Partial<InsightSceneInput> | undefined
    if (
      !body ||
      typeof body.productName !== 'string' ||
      typeof body.productCategory !== 'string' ||
      typeof body.description !== 'string' ||
      body.description.trim().length === 0
    ) {
      res.status(400).json({ error: 'Invalid insight-scene input' })
      return
    }
    const input: InsightSceneInput = {
      productName: body.productName,
      productCategory: body.productCategory,
      description: body.description.trim(),
      traceId: body.traceId,
    }
    const output = await runInsightScene(input)
    res.status(200).json(output)
  } catch (e) {
    if (isInsightError(e)) {
      res.status(500).json(e)
      return
    }
    const message = e instanceof Error ? e.message : String(e)
    res.status(500).json({ error: message })
  }
}
