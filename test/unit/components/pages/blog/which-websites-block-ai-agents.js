import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import * as postModule from '../../../../../src/components/pages/blog/which-websites-block-ai-agents'

const { BLOCKERS, DATASET_URL, ROBOTS, ROBOTS_BANS, STUDY } = postModule

const ROOT = path.resolve(__dirname, '../../../../..')
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8')

const POST = read('src/content/blog/which-websites-block-ai-agents.md')

const SITES = read(`static${DATASET_URL}`)
  .trim()
  .split('\n')
  .slice(1)
  .map(line => {
    const [rank, domain, refused, blockedBy, robots] = line.split(',')
    return {
      rank: Number(rank),
      domain,
      refused: refused === 'yes',
      blockedBy,
      readable: robots !== 'unreadable',
      bans: ['none', 'unreadable'].includes(robots) ? [] : robots.split(' ')
    }
  })

const refused = SITES.filter(site => site.refused)
const readable = SITES.filter(site => site.readable)
const banAI = readable.filter(site => site.bans.length > 0)
const site = domain => SITES.find(row => row.domain === domain)

describe('Which websites block AI agents post', () => {
  test('exports every name the post imports from its module', () => {
    const [, names] = POST.match(/^import \{ (.+) \} from '.+'$/m)
    names.split(', ').forEach(name => expect(postModule[name]).toBeDefined())
  })

  test('publishes the 1,000 sites it talks about', () => {
    expect(SITES).toHaveLength(1000)
    expect(new Set(SITES.map(({ domain }) => domain)).size).toBe(1000)
    expect(SITES.at(-1).rank).toBe(1453)
  })

  test('counts the refusals of every blocker as the dataset does', () => {
    BLOCKERS.forEach(({ keys, refused: count }) =>
      expect(
        refused.filter(({ blockedBy }) => keys.includes(blockedBy))
      ).toHaveLength(count)
    )
    expect(STUDY.refused).toBe(refused.length)
    expect(BLOCKERS.find(({ name }) => name === '11 others').keys).toHaveLength(
      11
    )
  })

  test('counts the robots.txt bans as the dataset does', () => {
    ROBOTS_BANS.forEach(({ bot, sites }) =>
      expect(readable.filter(({ bans }) => bans.includes(bot))).toHaveLength(
        sites
      )
    )
    const refusedReadable = refused.filter(row => row.readable)
    expect(ROBOTS).toEqual({
      readable: readable.length,
      banAI: banAI.length,
      banAIButServed: banAI.filter(row => !row.refused).length,
      refusedReadable: refusedReadable.length,
      refusedWithoutBan: refusedReadable.filter(({ bans }) => !bans.length)
        .length
    })
  })

  test('quotes the shares its title and description promise', () => {
    expect(STUDY.refusedShare).toBe('19%')
    expect(STUDY.openedShare).toBe('91%')
    expect(POST).toMatch(/^description: .*1,000 .*19% refused/m)
  })

  test('quotes the refusals of the first and last 250 sites', () => {
    const countRefused = rows => rows.filter(row => row.refused).length
    expect(POST).toContain(
      `Of the top 250, ${countRefused(
        SITES.slice(0, 250)
      )} refused us. Of the last 250, ${countRefused(SITES.slice(-250))} did.`
    )
  })

  test('names only sites the dataset backs', () => {
    ;[
      'nytimes.com',
      'reuters.com',
      'etsy.com',
      'ebay.com',
      'indeed.com',
      'zillow.com',
      'stackoverflow.com',
      'tesla.com',
      'lego.com'
    ].forEach(domain => expect(site(domain).refused).toBe(true))
    ;['bbc.com', 'cnn.com', 'pinterest.com', 'spotify.com'].forEach(domain => {
      expect(site(domain).refused).toBe(false)
      expect(site(domain).bans.length).toBeGreaterThan(0)
    })
    ;['etsy.com', 'indeed.com', 'britannica.com', 'lego.com'].forEach(
      domain => {
        expect(site(domain)).toMatchObject({ readable: true, bans: [] })
      }
    )
  })
})
