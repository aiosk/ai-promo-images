/**
 * Pipeline 主串行链 · PRD §7 · CLAUDE.md M7.1
 * POST /api/agents/pipeline
 * 编排 A1 → A2 → A3 → A4 → A5, 单 traceId 贯穿全链
 */

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { generateTraceId } from '../_lib/nanoid.js'
import { AgentError } from '../_lib/runAgent.js'
import type {
  PipelineInput,
  PipelineOutput,
  PipelineError,
} from '../../src/types/api.js'
import type { TraceEntry } from '../../src/types/trace.js'
import { runA1 } from './a1-scenes.js'
import { runA2 } from './a2-elements.js'
import { runA3 } from './a3-strategy.js'
import { runA4 } from './a4-prompt.js'
import { runA5 } from './a5-compliance.js'

export async function runPipeline(input: PipelineInput): Promise<PipelineOutput> {
  const traceId = input.traceId ?? generateTraceId()
  const traces: TraceEntry[] = []
  const brandTone = input.brandTone ?? '现代简约'

  try {
    const a1 = await runA1(
      {
        productName: input.productName,
        productCategory: input.productCategory,
        comments: input.comments,
      },
      traceId,
    )
    traces.push(a1.trace)

    const a2 = await runA2(
      {
        productName: input.productName,
        sceneTags: a1.output.sceneTags,
      },
      traceId,
    )
    traces.push(a2.trace)

    const a3 = await runA3(
      {
        productName: input.productName,
        channel: input.channel,
        brandTone,
        sceneTags: a1.output.sceneTags,
      },
      traceId,
    )
    traces.push(a3.trace)

    const a4 = await runA4(
      {
        productName: input.productName,
        strategies: a3.output.strategies,
        visualElements: a2.output.visualElements,
      },
      traceId,
    )
    traces.push(a4.trace)

    const a5 = await runA5(
      {
        prompts: a4.output.prompts,
      },
      traceId,
    )
    traces.push(a5.trace)

    return {
      traceId,
      sceneTags: a1.output.sceneTags,
      visualElements: a2.output.visualElements,
      strategies: a3.output.strategies,
      prompts: a4.output.prompts,
      compliance: a5.output.results,
      complianceOk: a5.output.allOk,
      traces,
    }
  } catch (e) {
    if (e instanceof AgentError) {
      traces.push(e.trace)
      const err: PipelineError = {
        traceId,
        failedStep: e.trace.step,
        message: e.message,
        traces,
      }
      throw err
    }
    throw e
  }
}

function isPipelineError(e: unknown): e is PipelineError {
  return (
    typeof e === 'object' &&
    e !== null &&
    'failedStep' in e &&
    'traces' in e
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
    const body = req.body as Partial<PipelineInput> | undefined
    if (
      !body ||
      typeof body.productName !== 'string' ||
      typeof body.productCategory !== 'string' ||
      typeof body.channel !== 'string' ||
      !Array.isArray(body.comments)
    ) {
      res.status(400).json({ error: 'Invalid pipeline input' })
      return
    }
    const input: PipelineInput = {
      productId: body.productId ?? '',
      productName: body.productName,
      productCategory: body.productCategory,
      channel: body.channel,
      basePersonas: body.basePersonas ?? [],
      proPersonas: body.proPersonas ?? [],
      scenes: body.scenes ?? [],
      comments: body.comments,
      brandTone: body.brandTone,
      traceId: body.traceId,
    }
    const output = await runPipeline(input)
    res.status(200).json(output)
  } catch (e) {
    if (isPipelineError(e)) {
      res.status(500).json(e)
      return
    }
    const message = e instanceof Error ? e.message : String(e)
    res.status(500).json({ error: message })
  }
}
