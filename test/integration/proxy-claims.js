import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

const DATED_RECORDS = [
  'src/content/blog/',
  'src/content/changelog/',
  'src/content/fragments/changelog.md'
]

const PRO = String.raw`(?:Microlink |any |every |all |a )?(?!(?:Pro|paid)(?: plans?| ones)? and free\b)(?:Pro\b(?: plans?)?|paid (?:plans?|ones))`

const PAID_ONLY = [
  String.raw`\bprox(?:y|ies)\b[^.,]{0,90}\b(?:is|are) (?:a )?Pro (?:capability|parameters?)`,
  String.raw`\b(?:prox(?:y|ies|ied)|residential routing)\b[^.,]{0,70}\b(?:included|automatically|available|ships|part|works|comes|reroutes it|for)\b[^.,]{0,20}\b(?:on|with|of|for|all of the) ${PRO}`,
  String.raw`\bproxy resolution\b[^.,]{0,12}\b(?:on|for) ${PRO}`,
  String.raw`\bproxy(?: rotation| resolution| routing)?\b\x60?[^.,|]{0,30}\b(?:requires?|needs?|used without) ${PRO}`,
  String.raw`\bproxy\.location\b[^.]{0,90}\bon any Pro plan`,
  String.raw`\bOn (?:a )?Pro(?: plan)?, (?:you do not retry|a named block|the API quietly)`,
  String.raw`\b${PRO}(?:\]\([^)]*\))? includes?\b[^.,]{0,30}\bproxy\b`,
  String.raw`\bproxy for any \[?pro plan|\bproxy resolution included for any \[?pro plan`,
  String.raw`\bPro plans can bypass\b`,
  String.raw`\bmicrolink: '(?:Managed|Included) on Pro'`,
  String.raw`\bheaders,? and proxy are Pro parameters`,
  String.raw`\bproxy, headers,? and ttl on Pro\b`,
  String.raw`\bEPROXYNEEDED\b[^.]{0,40}\bon every plan`,
  String.raw`\bBypassing this restriction requires Microlink's PRO plan`
].map(source => new RegExp(source, 'i'))

const REJECTED_OPTION =
  /(?<![\w$.-])['"]?proxy['"]?\s*:\s*true\b|\bproxy=\{?true\b/

const toProse = source =>
  source
    .replace(/<ProBadge\s*\/>/g, 'PRO')
    .replace(/<ProxyHeadersTtlLinks[^>]*\/>/g, 'proxy, headers, and ttl')
    .replace(/<\/?[A-Za-z][^>]*>/g, '')
    .replace(/\{' '\}/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')

const paidOnlyClaim = source => {
  const prose = toProse(source)
  for (const pattern of PAID_ONLY) {
    const match = prose.match(pattern)
    if (match) return match[0]
  }
}

const rejectedOption = source => source.match(REJECTED_OPTION)?.[0]

const SOURCES = execFileSync('git', ['ls-files', '-z', '--', 'src'], {
  encoding: 'utf8'
})
  .split('\0')
  .filter(file => /\.(jsx?|md)$/.test(file))
  .filter(file => !DATED_RECORDS.some(record => file.startsWith(record)))
  .map(file => ({ file, source: fs.readFileSync(file, 'utf8') }))

const findIn = find =>
  SOURCES.flatMap(({ file, source }) => {
    const found = find(source)
    return found ? [`${file}: ${found}`] : []
  })

test('the proxy is never described as limited to paid plans', () => {
  expect(findIn(paidOnlyClaim)).toEqual([])
})

test('no page sets proxy to true, which the API rejects', () => {
  expect(findIn(rejectedOption)).toEqual([])
})

describe('the paid-only check', () => {
  test.each([
    'Residential proxy routing is a Pro capability.',
    "residential proxy resolution</Link>{' '} reroutes it on Pro.",
    '<LinkComponent>Pro plans</LinkComponent> can bypass most protections.',
    "Proxy rotation is part of <Link href='/pricing'>Pro plans</Link>",
    'Proxy rotation ships with every Pro plan.',
    'The proxy requires a Pro plan.',
    'Proxy rotation needs a paid plan.',
    'The proxy is included on all paid plans.',
    'automatic proxy resolution comes with all of the paid ones',
    'proxy resolution on <ProBadge /> plans',
    '| `proxy` parameter used without a <ProBadge /> plan |'
  ])('catches: %s', copy => {
    expect(paidOnlyClaim(copy)).toBeTruthy()
  })

  test.each([
    'Every API key, the free one included, comes with the proxy.',
    'Proxy is available on Pro and free plans.',
    'Proxy is available on Pro plans and free keys.',
    'Proxy is available on paid plans and free keys.',
    'Pro plans include more requests, and the proxy comes with every API key.',
    'The proxy works with any API key. Pro plans add volume.',
    '25 requests a day with every Pro feature, proxy included.'
  ])('allows: %s', copy => {
    expect(paidOnlyClaim(copy)).toBeUndefined()
  })
})

describe('the rejected option check', () => {
  test.each([
    '{ proxy: true }',
    '{ proxy : true }',
    "{ 'proxy': true }",
    '{"proxy": true}',
    'proxy={true}',
    '?url=x&proxy=true',
    '<code>proxy: true</code>',
    '`proxy: true`',
    "note='proxy: true'"
  ])('catches: %s', code => {
    expect(rejectedOption(code)).toBeTruthy()
  })

  test.each([
    "{ proxy: { location: 'fr' } }",
    'proxy: process.env.PROXY_URL',
    'isProxy: true'
  ])('allows: %s', code => {
    expect(rejectedOption(code)).toBeUndefined()
  })
})
