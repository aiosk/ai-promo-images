/**
 * Validation Score Handler · POST /api/agents/validation-score
 * 对应 PRD §5.5 A8 / 宪法 B4.7
 */

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { generateTraceId } from '../_lib/nanoid.js'
import { AgentError } from '../_lib/runAgent.js'
import { runA8 } from './a8-validation-score.js'
import type {
  ValidationScoreInput,
  ValidationScoreOutput,
  ValidationScoreError,
} from '../../src/types/api.js'

export async function runValidationScore(
  input: ValidationScoreInput,
): Promise<ValidationScoreOutput> {
  const traceId = input.traceId ?? generateTraceId()
  try {
    const a8 = await runA8(
      {
        productName: input.productName,
        productCategory: input.productCategory,
        channel: input.channel,
        personaLabel: input.personaLabel,
        sceneLabel: input.sceneLabel,
        imageLabel: input.imageLabel,
      },
      traceId,
    )
    return {
      traceId,
      result: a8.output,
      trace: a8.trace,
    }
  } catch (e) {
    if (e instanceof AgentError) {
      const err: ValidationScoreError = {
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

function isValidationError(e: unknown): e is ValidationScoreError {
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
    const body = req.body as Partial<ValidationScoreInput> | undefined
    if (
      !body ||
      typeof body.productName !== 'string' ||
      typeof body.productCategory !== 'string' ||
      typeof body.channel !== 'string' ||
      typeof body.personaLabel !== 'string' ||
      typeof body.sceneLabel !== 'string' ||
      typeof body.imageLabel !== 'string'
    ) {
      res.status(400).json({ error: 'Invalid validation-score input' })
      return
    }
    const input: ValidationScoreInput = {
      productName: body.productName,
      productCategory: body.productCategory,
      channel: body.channel,
      personaLabel: body.personaLabel,
      sceneLabel: body.sceneLabel,
      imageLabel: body.imageLabel,
      traceId: body.traceId,
    }
    const output = await runValidationScore(input)
    res.status(200).json(output)
  } catch (e) {
    if (isValidationError(e)) {
      res.status(500).json(e)
      return
    }
    const message = e instanceof Error ? e.message : String(e)
    res.status(500).json({ error: message })
  }
}
