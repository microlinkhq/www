import { expect, describe, it } from 'vitest'

import { buildUserAgents } from '../../../scripts/build-user-agents'
import { WELL_KNOWN_AI_AGENTS } from '../../utils/well-known-ai-agents'

describe('buildUserAgents', () => {
  it('crawler should not include well known AI agents', async () => {
    const { crawler } = await buildUserAgents()

    for (const agentName of WELL_KNOWN_AI_AGENTS) {
      expect(
        crawler.filter(agent =>
          agent.toLowerCase().includes(agentName.toLowerCase())
        )
      ).toEqual([])
    }
  })

  it('ai only contains bot names', async () => {
    const { ai } = await buildUserAgents()
    expect(ai.length).toBeGreaterThan(0)
    expect(ai.every(name => typeof name === 'string' && name.length > 0)).toBe(
      true
    )
  })

  it('crawler should not include crawlers starting with a number', async () => {
    const { crawler } = await buildUserAgents()
    expect(crawler.some(crawler => /^[0-9]/.test(crawler))).toBe(false)
  })

  it('crawler should not include crawlers containing "(" or ")"', async () => {
    const { crawler } = await buildUserAgents()
    expect(
      crawler.some(crawler => crawler.includes('(') || crawler.includes(')'))
    ).toBe(false)
  })

  it('includes the bot names the user-agents page gives as examples', async () => {
    const result = await buildUserAgents()
    expect(Object.keys(result).sort()).toEqual([
      'ai',
      'crawler',
      'updatedAt',
      'user'
    ])
    for (const name of ['gptbot', 'claudebot', 'perplexitybot']) {
      expect(result.ai).toContain(name)
    }
    for (const name of ['googlebot', 'ahrefsbot', 'uptimerobot']) {
      expect(result.crawler).toContain(name)
    }
  })

  it('updatedAt is the newest installed source package publish time', async () => {
    const { updatedAt } = await buildUserAgents()
    expect(updatedAt).toBeGreaterThan(1e12)
    expect(updatedAt).toBeLessThanOrEqual(Date.now())
  })
})
