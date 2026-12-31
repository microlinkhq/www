import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

const UNREVIEWED_RECORDS = [
  'src/content/blog/',
  'src/content/changelog/',
  'src/content/fragments/changelog.md',
  'src/content/terms.md',
  'src/content/subprocessors.md'
]

const SPACE = String.raw`(?:\s|&nbsp;|\\u00a0)+`

const EMAIL_CHANGE = 'a plan is changed or cancelled by email'
const PERIOD_END = 'a cancelled plan keeps working until the period ends'
const NEXT_CYCLE = 'a downgrade waits for the next billing cycle'
const PLAN_CHANGE_CLAIMS = [EMAIL_CHANGE, PERIOD_END, NEXT_CYCLE]

const WRONG_CLAIMS = {
  'the free key includes every Pro feature': [
    String.raw`\bevery${SPACE}Pro${SPACE}(?:features?|capabilit(?:y|ies))\b`,
    String.raw`\bfree API key (?:already )?includes every feature\b`,
    String.raw`\bfree API key with every feature included\b`,
    String.raw`\bEvery feature on the free API\b`,
    String.raw`\bfree included, unlocks the same (?:toolbox|set of capabilities)\b`,
    String.raw`\bunrestricted access to all\b`,
    String.raw`\bfree tier covers the whole${SPACE}API\b`
  ],
  'a hard-coded request volume': [
    String.raw`\b641M`,
    String.raw`\+700M requests`
  ],
  'the uptime SLA applies to every plan': [
    String.raw`\bSLA Guaranteed\b`,
    String.raw`\['SLA', 'Guaranteed'\]`,
    String.raw`\bSLA guarantees\b`,
    String.raw`\bevery plan ships with a 99\.9% uptime SLA`,
    String.raw`\bguaranteed (?:performance|latency)\b`,
    String.raw`\bguarantees 99\.9% uptime\b`,
    String.raw`\blabel: 'uptime' \}`
  ],
  'volume discounts exist': [
    String.raw`\bvolume discounts? (?:are|is) negotiated\b`,
    String.raw`\bcustom volume discounts?\b`,
    String.raw`\bannual billing or volume discounts\b`
  ],
  'a concrete enterprise price': [String.raw`sku: 'enterprise',[^}]*\bprice:`],
  'SOC 2 compliance': [String.raw`\bSOC ?2 compliant\b`],
  'the page body is never stored': [
    String.raw`\bdoes not store the body of the pages\b`
  ],
  'a guaranteed support response': [
    String.raw`\bguaranteed response\b`,
    String.raw`\bexclusive top-tier engineers\b`
  ],
  'a free-key parameter needs a paid plan': [
    String.raw`\b(?:requires?|needs?) a PRO plan\b(?! for using)`,
    String.raw`\bused without Pro plan\b`,
    String.raw`\bintegration[^.]{0,80}\bpaid plans only\b`,
    String.raw`\bSee \[pricing\]\(/pricing\) for upgrading your plan\b`
  ],
  'every request needs an API key': [
    String.raw`\bAPI key authentication required for all requests\b`
  ],
  'x-api-header-* forwarding is paid only': [
    String.raw`\bx-api-header-\*[^.]{0,60}\bis a Pro capability\b`
  ],
  [EMAIL_CHANGE]: [
    String.raw`\bcancel by sending an email\b`,
    String.raw`\bcancel[^.]{0,80}\bby emailing\b`,
    String.raw`\bemail[^.]{0,80}\bto cancel\b`,
    String.raw`\b(?:downgrades?|billing cycle)\b[^.]{0,60}\. Just email\b`,
    String.raw`\bupgrade your plan, just \[contact us\]`
  ],
  [PERIOD_END]: [String.raw`\bkeep access (?:through|until) the end\b`],
  [NEXT_CYCLE]: [
    String.raw`\bdowngrades (?:apply|take effect) at the start of the next billing cycle\b`
  ],
  'priority rendering exists': [String.raw`\bpriority rendering\b`],
  'the testimonials are placeholders': [
    String.raw`\breplace with real customer quotes\b`
  ]
}

const PATTERNS = Object.entries(WRONG_CLAIMS).flatMap(([claim, sources]) =>
  sources.map(source => ({ claim, pattern: new RegExp(source, 'i') }))
)

const toProse = source =>
  source
    .replace(/<ProBadge\s*\/>/g, 'PRO')
    .replace(/<\/?(?:b|strong|Link|code)\b[^>]*>/g, '')
    .replace(/\{' '\}/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')

const wrongClaim = source => {
  const prose = toProse(source)
  for (const { claim, pattern } of PATTERNS) {
    const match = prose.match(pattern)
    if (match) return `${claim}: ${match[0]}`
  }
}

const isScanned = file =>
  /\.(jsx?|md)$/.test(file) &&
  !UNREVIEWED_RECORDS.some(record => file.startsWith(record))

const read = file => fs.readFileSync(file, 'utf8')

const SOURCES = execFileSync('git', ['ls-files', '-z', '--', 'src'], {
  encoding: 'utf8'
})
  .split('\0')
  .filter(isScanned)
  .map(file => ({ file, source: read(file) }))

test('no page repeats a plan or trust claim the product does not back', () => {
  const found = SOURCES.flatMap(({ file, source }) => {
    const claim = wrongClaim(source)
    return claim ? [`${file}: ${claim}`] : []
  })
  expect(found).toEqual([])
})

test.each([
  'Cancel by sending an email to us.',
  'You can cancel at any time by emailing us.',
  'Email the inbox from the address you signed up with to cancel a plan.',
  'Downgrades are manual. Just email us.',
  'It changes on your next billing cycle. Just email us.',
  'If you want to upgrade your plan, just [contact us](mailto:x).',
  'You keep access through the end of your paid period.',
  'You keep access until the end of the period already paid.',
  'Downgrades apply at the start of the next billing cycle.',
  'Downgrades take effect at the start of the next billing cycle.'
])('the guard rejects "%s"', sentence => {
  expect(wrongClaim(sentence)).toBeDefined()
})

const planChangeContradictions = prose =>
  PATTERNS.filter(
    ({ claim, pattern }) =>
      PLAN_CHANGE_CLAIMS.includes(claim) && pattern.test(prose)
  )

test.each([
  'You can cancel at any time by emailing us.',
  'You keep access until the end of the period already paid.',
  'Downgrades take effect at the start of the next billing cycle.'
])('the terms check rejects "%s"', sentence => {
  expect(planChangeContradictions(sentence)).not.toEqual([])
})

test('the terms describe plan changes the way the dashboard makes them', () => {
  const terms = toProse(read('src/content/terms.md'))
  expect(planChangeContradictions(terms)).toEqual([])
  expect(terms).toMatch(
    /upgrade or downgrade a self-serve paid plan from \[your dashboard\]/
  )
  expect(terms).toMatch(
    /cancel a self-serve paid plan at any time from \[your dashboard\]/
  )
  expect(terms).toMatch(/Downgrades also take effect immediately/)
  expect(terms).toMatch(/cancellation takes effect immediately/)
})

describe('request volume comes from the analytics data', () => {
  test.each([
    'src/components/patterns/Plans/PlansFooter.js',
    'src/components/pages/antibot/overview.js'
  ])('%s reads reqs_pretty from data/analytics.json', file => {
    const source = read(file)
    expect(source).toMatch(/data\/analytics\.json'/)
    expect(source).toMatch(/reqs_pretty: reqsPretty/)
    expect(source).toMatch(/\{reqsPretty\}\+|`\$\{reqsPretty\}\+`/)
  })
})

describe('the free key copy names its limits', () => {
  test('the home FAQ says what paid plans add', () => {
    const prose = toProse(read('src/components/pages/home/faqs.js'))
    expect(prose).toMatch(/the prompt parameter/)
    expect(prose).toMatch(
      /\{PAID_REQUEST_TIMEOUT_SPAN\} second timeout depending on the plan/
    )
    expect(prose).toMatch(/\{FREE_PLAN_REQUEST_TIMEOUT_SECONDS\}s\)/)
  })

  test('the authentication docs exclude prompt from the free key', () => {
    const source = read('src/content/docs/api/basics/authentication.md')
    expect(source).toMatch(/except `prompt`/)
    expect(source).toMatch(/from 'helpers\/plan-timeouts'/)
  })
})

describe('the scanned files', () => {
  test.each([
    'src/pages/pricing.js',
    'src/components/pages/home/faqs.jsx',
    'src/content/docs/api/basics/authentication.md'
  ])('scans %s', file => {
    expect(isScanned(file)).toBe(true)
  })

  test.each([
    'src/content/blog/introducing-nodebox.md',
    'src/content/changelog/2026-10.md',
    'src/content/fragments/changelog.md',
    'src/content/terms.md',
    'src/content/subprocessors.md',
    'src/data/plans.json'
  ])('skips %s', file => {
    expect(isScanned(file)).toBe(false)
  })
})

describe('the claim check', () => {
  test.each([
    'with every <strong>Pro</strong> feature',
    "with every <Link href='/pricing'>Pro</Link> feature",
    'with every <code>Pro</code> feature',
    "with every Pro{' '}\n          feature",
    'with every **Pro** feature',
    'Sign up: 25 requests per day with every Pro feature, no credit card.',
    'requests per day with every Pro\n              feature, no credit card.',
    'with every Pro&nbsp;feature.',
    "title: 'A free tier with every Pro\\u00a0feature',",
    'and every Pro capability, no credit card.',
    'Every account gets a free API key with every feature included.',
    'Volume. The free API key already includes every feature, such as',
    'Every plan, free included, unlocks the same toolbox.',
    "'Every feature on the free API\\u00a0key.'",
    'so the free\n        tier covers the whole&nbsp;API.',
    "<Stat value='641M+'>requests last month</Stat>",
    'Microlink handles +700M requests every month.',
    "{ value: '99.9', unit: '%', label: 'SLA Guaranteed' }",
    "{['SLA', 'Guaranteed'].map(children => (",
    '& SLA guarantees',
    "{ value: '99.9%', label: 'uptime' },",
    'and every plan ships with a <b>99.9% uptime SLA</b>.',
    'a 99.9% uptime SLA and guaranteed performance for business-critical',
    'Microlink guarantees 99.9% uptime backed by a formal SLA.',
    'Volume discounts are negotiated per contract.',
    'with custom volume discounts as your usage grows.',
    'Do you offer annual billing or volume discounts?',
    "sku: 'enterprise', name: 'Enterprise', price: '500',",
    'SOC 2 compliant infrastructure protecting your performance data.',
    'Microlink does not store the body of the pages it fetches',
    'Direct support via chat with guaranteed response.',
    'Support from exclusive top-tier engineers.',
    '- API key authentication required for all requests.',
    'Forwarding x-api-header-* secrets to the target fetch is a Pro capability',
    'Both approaches require a <ProBadge /> plan.',
    '- `EHEADERS` — `headers` requires a <ProBadge /> plan.',
    'need a <ProBadge /> plan, the same as [headers](/docs/api/parameters/headers).',
    '| `ttl` used without Pro plan | Upgrade to a <ProBadge /> plan |',
    'a dedicated integration rather than a normal fetch, and those are available on paid plans only.',
    'See [pricing](/pricing) for upgrading your plan.',
    "with unrestricted access to all{' '}\n              <Link href='/docs/api/parameters/pdf'>",
    '// TODO: replace with real customer quotes once collected.',
    'custom headers, proxy support, and priority rendering are included from the free key up.'
  ])('catches: %s', copy => {
    expect(wrongClaim(copy)).toBeTruthy()
  })

  test.each([
    'Sign up: 25 requests per day with proxy, headers and ttl, no credit card.',
    'One skill covers every product: screenshots, PDFs and markdown.',
    "{ value: '99.9', unit: '%', label: 'SLA on paid plans' }",
    'and every paid plan ships with a <b>99.9% uptime SLA</b>.',
    'Annual contracts get a 10% discount. There are no volume discounts.',
    "sku: 'free', name: 'Free', price: '0',",
    'Browserbase documents SOC 2 Type II and HIPAA.',
    'Microlink caches the fetched page HTML for up to an hour.',
    'Direct support via chat with the engineers who build Microlink.',
    'x-api-header-* headers are forwarded on every plan.',
    'You need a <ProBadge/> plan for using [ttl](/docs/api/parameters/ttl) query parameter.',
    '- `ETTL` or `ESTTL`: configurable cache parameters require an API key, and the free one works.',
    'Paid plans raise the limits to 60 seconds, 128 MB, unlimited code size and unrestricted outgoing requests.'
  ])('allows: %s', copy => {
    expect(wrongClaim(copy)).toBeUndefined()
  })
})
