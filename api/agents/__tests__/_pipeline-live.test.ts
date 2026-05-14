/**
 * Pipeline 完整 live probe (W4 端到端验证)
 * 默认 skip; LIVE=1 时触发, 烧真实 API token
 */

import { describe, it, expect } from 'vitest'
import { runPipeline } from '../pipeline'
import vocData from '../../../src/mocks/voc.json'
import type { VocComment } from '../../../src/types/api'

const LIVE = process.env.LIVE === '1'

describe.skipIf(!LIVE)('Pipeline live probe (real DeepSeek)', () => {
  it('runs full A1-A5 on p1 雅诗兰黛', async () => {
    const all = vocData as unknown as VocComment[]
    const comments = all.filter((c) => c.productId === 'p1')

    const start = Date.now()
    const result = await runPipeline({
      productId: 'p1',
      productName: '雅诗兰黛小棕瓶精华液',
      productCategory: '护肤',
      channel: '直通车',
      basePersonas: [],
      proPersonas: [],
      scenes: [],
      comments,
      brandTone: '优雅奢宠',
    })
    const totalMs = Date.now() - start

    console.log('\n=== PIPELINE OUTPUT ===')
    console.log(`traceId: ${result.traceId}`)
    console.log(`Total latency: ${totalMs}ms`)
    console.log(`complianceOk: ${result.complianceOk}`)
    console.log('\n--- per-step trace ---')
    result.traces.forEach((t) => {
      console.log(`  [${t.step}] ${t.latencyMs}ms · ${t.status}`)
    })

    console.log('\n--- A1 sceneTags ---')
    console.log(JSON.stringify(result.sceneTags, null, 2))
    console.log('\n--- A2 visualElements ---')
    console.log(JSON.stringify(result.visualElements, null, 2))
    console.log('\n--- A3 strategies ---')
    console.log(JSON.stringify(result.strategies, null, 2))
    console.log('\n--- A4 prompts ---')
    console.log(JSON.stringify(result.prompts, null, 2))
    console.log('\n--- A5 compliance ---')
    console.log(JSON.stringify(result.compliance, null, 2))

    expect(result.traces).toHaveLength(5)
    expect(result.sceneTags.length).toBeGreaterThanOrEqual(1)
    expect(result.visualElements.length).toBeGreaterThanOrEqual(1)
    expect(result.strategies.length).toBeGreaterThanOrEqual(1)
    expect(result.prompts.length).toBeGreaterThanOrEqual(1)
    expect(result.compliance.length).toBeGreaterThanOrEqual(1)
    expect(totalMs).toBeLessThan(90_000)
  }, 120_000)
})
