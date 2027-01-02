import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import { Link } from '../../../../../src/components/elements/Link'
import themeSpec from '../../../../../src/theme'
import { draftPosts } from '../../../../../src/build/draft-posts'

import * as postModule from '../../../../../src/components/pages/blog/which-websites-block-ai-agents'

vi.mock('@gatsbyjs/reach-router', () => ({
  useLocation: () => ({ pathname: '/' })
}))

const {
  BLOCKERS,
  BlockersTable,
  DATASET_URL,
  ROBOTS,
  ROBOTS_BANS,
  RobotsTable,
  STUDY
} = postModule

const ROOT = path.resolve(__dirname, '../../../../..')
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8')

const POST = read('src/content/blog/which-websites-block-ai-agents.md')

const DATASET =
  'src/components/pages/blog/which-websites-block-ai-agents/dataset.csv'
const PUBLIC_DATASET = `static${new URL(DATASET_URL).pathname}`
const isDraft = draftPosts().includes(
  path.join(ROOT, 'src/content/blog/which-websites-block-ai-agents.md')
)

const SITES = read(isDraft ? DATASET : PUBLIC_DATASET)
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
const refusedReadable = refused.filter(site => site.readable)
const site = domain => SITES.find(row => row.domain === domain)

const percentage = (part, whole) => `${Math.round((part / whole) * 100)}%`

const tableRows = Component => {
  const markup = renderToStaticMarkup(
    <ThemeProvider theme={themeSpec}>
      <Component />
    </ThemeProvider>
  )
  return [...markup.matchAll(/<tr[^>]*>(.*?)<\/tr>/g)]
    .slice(1)
    .map(([, row]) =>
      [...row.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map(([, cell]) =>
        cell.replace(/<[^>]+>/g, '')
      )
    )
}

describe('Which websites block AI agents post', () => {
  test('exports every name the post imports from its module', () => {
    const [, names] = POST.match(
      /^import \{ (.+) \} from 'components\/pages\/blog\/which-websites-block-ai-agents'$/m
    )
    names.split(', ').forEach(name => expect(postModule[name]).toBeDefined())
  })

  test('keeps its headings static so their anchors stay readable', () => {
    expect(POST).not.toMatch(/^#+ .*\{/m)
  })

  test('links the dataset with the site link style', () => {
    expect(POST).toContain(
      '<Link href={DATASET_URL} isInternal externalIcon={false}>'
    )
  })

  test('keeps the dataset link in the same tab with no external arrow', () => {
    const markup = renderToStaticMarkup(
      <ThemeProvider theme={themeSpec}>
        <Link href={DATASET_URL} isInternal externalIcon={false}>
          Download
        </Link>
      </ThemeProvider>
    )

    expect(markup).toContain(`href="${DATASET_URL}"`)
    expect(markup).not.toContain('target=')
    expect(markup).not.toContain('<svg')
  })

  test('serves the dataset from the site as a download', () => {
    const { origin, pathname } = new URL(DATASET_URL)
    const headers = JSON.parse(read('vercel.json'))
      .headers.filter(({ source }) => new RegExp(`^${source}$`).test(pathname))
      .flatMap(rule => rule.headers)

    expect(origin).toBe('https://microlink.io')
    expect(headers).toContainEqual({
      key: 'Content-Disposition',
      value: 'attachment'
    })
  })

  test('publishes the dataset only together with the post', () => {
    expect(fs.existsSync(path.join(ROOT, PUBLIC_DATASET))).toBe(!isDraft)
  })

  test('encodes the target URL a reader pastes into the request', () => {
    expect(POST).toContain("--data-urlencode 'url=")
    expect(POST).not.toContain("-d 'url=")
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
    expect(ROBOTS).toEqual({
      readable: readable.length,
      banAI: banAI.length,
      banAIButServed: banAI.filter(row => !row.refused).length,
      refusedReadable: refusedReadable.length,
      refusedWithoutBan: refusedReadable.filter(({ bans }) => !bans.length)
        .length
    })
  })

  test('lists every AI bot the dataset bans', () => {
    expect(new Set(ROBOTS_BANS.map(({ bot }) => bot))).toEqual(
      new Set(readable.flatMap(({ bans }) => bans))
    )
  })

  test('derives every share and remainder from the dataset', () => {
    const cloudflare = refused.filter(
      ({ blockedBy }) => blockedBy === 'cloudflare'
    )
    const opened = BLOCKERS.reduce((total, row) => total + row.opened, 0)

    expect(STUDY).toMatchObject({
      refusedShare: percentage(refused.length, SITES.length),
      cloudflareShare: percentage(cloudflare.length, refused.length),
      banAIShare: percentage(banAI.length, readable.length),
      banAIButServedShare: percentage(
        banAI.filter(row => !row.refused).length,
        banAI.length
      ),
      refusedWithoutBanShare: percentage(
        refusedReadable.filter(({ bans }) => !bans.length).length,
        refusedReadable.length
      ),
      opened,
      openedShare: percentage(opened, refused.length),
      notOpened: refused.length - opened
    })
  })

  test('never opens more sites of a blocker than it refused', () => {
    BLOCKERS.forEach(({ refused, opened }) =>
      expect(opened).toBeLessThanOrEqual(refused)
    )
  })

  test('renders each blocker with its totals', () => {
    expect(tableRows(BlockersTable)).toEqual([
      ...BLOCKERS.map(({ name, refused, opened }) => [
        name,
        String(refused),
        String(opened)
      ]),
      ['Total', String(refused.length), String(STUDY.opened)]
    ])
  })

  test('renders each bot with its share of the readable sites', () => {
    expect(tableRows(RobotsTable)).toEqual(
      ROBOTS_BANS.map(({ bot, owner, sites }) => [
        bot,
        owner,
        `${sites} (${percentage(sites, readable.length)})`
      ])
    )
  })

  test('quotes the shares its description promises', () => {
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
