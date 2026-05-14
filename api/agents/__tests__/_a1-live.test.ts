/**
 * A1 真实 DeepSeek 联调 (W4 prompt 质量验证)
 * 默认 skip; LIVE=1 时触发, 烧真实 API token
 */

import { describe, it, expect } from 'vitest'
import { runA1 } from '../a1-scenes'
import vocData from '../../../src/mocks/voc.json'
import type { VocComment } from '../../../src/types/api'

const LIVE = process.env.LIVE === '1'

describe.skipIf(!LIVE)('A1 live probe (real DeepSeek)', () => {
  it('extracts scene tags from p1 雅诗兰黛 comments', async () => {
    const all = vocData as unknown as VocComment[]
    const comments = all.filter((c) => c.productId === 'p1')

    const result = await runA1(
      {
        productName: '雅诗兰黛小棕瓶精华液',
        productCategory: '护肤',
        comments,
      },
      'probe-001',
    )

    console.log('\n=== A1 OUTPUT ===')
    console.log(JSON.stringify(result.output, null, 2))
    console.log(`\nLatency: ${result.trace.latencyMs}ms\n`)

    expect(result.output.sceneTags.length).toBeGreaterThanOrEqual(1)
    expect(result.output.sceneTags[0].key).toBeTruthy()
    expect(result.output.sceneTags[0].label).toBeTruthy()
    expect(result.output.sceneTags[0].rationale).toBeTruthy()
  }, 60_000)
})
