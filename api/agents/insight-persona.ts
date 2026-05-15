/**
 * Insight Persona Handler · POST /api/agents/insight-persona
 * 对应 PRD §7 A6 / 宪法 B4.1
 */

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { generateTraceId } from '../_lib/nanoid.js'
import { AgentError } from '../_lib/runAgent.js'
import { runA6 } from './a6-insight-persona.js'
import type {
  InsightPersonaInput,
  InsightPersonaOutput,
  InsightPersonaError,
} from '../../src/types/api.js'

export async function runInsightPersona(
  input: InsightPersonaInput,
): Promise<InsightPersonaOutput> {
  const traceId = input.traceId ?? generateTraceId()
  try {
    const a6 = await runA6(
      {
        productName: input.productName,
        productCategory: input.productCategory,
        userDescription: input.description,
      },
      traceId,
    )
    return {
      traceId,
      persona: a6.output.persona,
      trace: a6.trace,
    }
  } catch (e) {
    if (e instanceof AgentError) {
      const err: InsightPersonaError = {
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

function isInsightError(e: unknown): e is InsightPersonaError {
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
    const body = req.body as Partial<InsightPersonaInput> | undefined
    if (
      !body ||
      typeof body.productName !== 'string' ||
      typeof body.productCategory !== 'string' ||
      typeof body.description !== 'string' ||
      body.description.trim().length === 0
    ) {
      res.status(400).json({ error: 'Invalid insight-persona input' })
      return
    }
    const input: InsightPersonaInput = {
      productName: body.productName,
      productCategory: body.productCategory,
      description: body.description.trim(),
      traceId: body.traceId,
    }
    const output = await runInsightPersona(input)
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
