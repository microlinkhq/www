import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const SRC = path.join(process.cwd(), 'src')
const SOURCE_SUFFIX = /\.(jsx?|md)$/
const CAPTURED_DATA_OR_STYLES = /\.(json|s?css)$/
const DATED_OR_GENERATED = [
  'content/fragments/changelog.md',
  'components/pages/editor/monaco-dts.js'
]

const GAP = String.raw`[ -]?`
const PAID = String.raw`(?:paid|pro|self-serve)`
const EVERY_PAID_PLAN = String.raw`(?:(?:on|with) (?:a |any |every )?${PAID}(?: plans?)?|${PAID} plans?[^.|]{0,40}?)`
const seconds = value =>
  String.raw`(?<!\d to )\b${value}${GAP}(?:s\b|sec\b|seconds?\b)`

const STALE_CLAIMS = {
  '90 second requests on every paid plan': [
    String.raw`${seconds(90)} (?:on|with) (?:a |any |every )?${PAID}\b`,
    String.raw`\b${PAID} plans? (?:allow|get|stop at|have|has|extends? it to)[^.|]{0,20}?${seconds(
      90
    )}`,
    String.raw`\braises? the timeout to ${seconds(90)}`,
    String.raw`${seconds(90)} pro\b`
  ],
  '60 second functions on every paid plan': [
    String.raw`${seconds(
      60
    )} (?:(?:ceiling|budget|limit) )?${EVERY_PAID_PLAN}(?=[^.|]*function)`,
    String.raw`\bfunctions?\b[^.|]{0,60}?${seconds(
      60
    )} (?:on|with) (?:a |any )?${PAID}\b`,
    String.raw`\bpaid plans? (?:allow|get|raise the limits to|raise that to|up to)[^.|]{0,20}?${seconds(
      60
    )}`,
    String.raw`${seconds(60)} pro\b`,
    String.raw`\b60 second functions\b`
  ],
  'a longer timeout refused on the free plan too': [
    String.raw`\ba higher value is refused\b`,
    String.raw`\band a timeout above your plan[’']s maximum is refused\b`
  ],
  'a 31 day cache ttl': [String.raw`\b31[ -]?days?\b`, String.raw`\b31d\b`]
}

const collapse = source =>
  source
    .replace(/<\/?[A-Za-z][^>]*>/g, '')
    .replace(/\{' '\}/g, ' ')
    .replace(/&nbsp;|\\u00a0/g, ' ')
    .replace(/\s+/g, ' ')

const sourceFiles = fs
  .readdirSync(SRC, { recursive: true })
  .filter(
    file => SOURCE_SUFFIX.test(file) && !DATED_OR_GENERATED.includes(file)
  )

const claimsIn = source => {
  const texts = [source, collapse(source)]
  return Object.entries(STALE_CLAIMS)
    .filter(([, patterns]) =>
      patterns.some(pattern =>
        texts.some(text => new RegExp(pattern, 'i').test(text))
      )
    )
    .map(([claim]) => claim)
}

describe('request, function and cache limits depend on the plan', () => {
  test.each([
    '90 seconds on a paid plan.',
    'Paid plans allow 90 seconds per request',
    'Paid plans stop at 90 seconds',
    'a paid plan extends it to 90 seconds',
    'A paid plan adds quota and raises the timeout to 90s',
    '30s free, 90s pro',
    'On paid plans a function gets up to 30 seconds. A function has 60 seconds on a paid plan',
    'a 60-second ceiling on paid plans for each function',
    'Paid plans raise the limits to 60 seconds, 128 MB',
    'a paid plan gets up to 60 seconds, 128 MB',
    '10s free, 60s pro',
    '60 second functions',
    '30s free; a higher value is refused',
    'by plan, and a timeout above your plan’s maximum is refused',
    'TTL from 1 minute to 31 days.',
    'cache them for up to 31 days',
    'the 31-day maximum',
    'ttl=max # equivalent to `31d`',
    "from 1{' '}\n minute to 31 days",
    '90 seconds on any pro plan',
    'Pro plans allow 90 seconds',
    'Self-serve plans get 90 seconds',
    '90 sec on paid plans',
    '90 seconds with a paid plan',
    '90 seconds on every paid plan',
    'Paid plans have 90 seconds',
    'A paid plan has 90 seconds',
    'Paid plans extend it to 90 seconds',
    'a 60 second budget with paid plans for each function',
    'a 60 second limit on a paid plan for each function',
    '60 seconds on any paid plan for each function',
    '60 seconds on every paid plan for each function',
    '60 seconds paid plans give every function',
    'functions run 60 seconds with a paid plan',
    'functions run 60 seconds on any paid plan',
    'Paid plans allow 60 seconds',
    'Paid plans get 60 seconds',
    'Paid plans raise that to 60 seconds',
    'a paid plan up to 60 seconds',
    '90 seconds on a <b>paid</b> plan',
    "90 seconds on a{' '}paid plan",
    '90&nbsp;seconds on paid plans',
    String.raw`90\u00a0seconds on paid plans`,
    '90 seconds on a\n      paid plan',
    "<Stat label='90 seconds on paid plans' />"
  ])('the guard catches "%s"', claim => {
    expect(claimsIn(claim)).not.toEqual([])
  })

  test.each([
    '30 to 90 seconds on a paid plan, by plan.',
    '30 seconds on Hobby and Plus, 60 seconds on Pro and 90 seconds on Growth and Scale',
    'up to 14 days on Growth and Scale',
    'Paid plans allow 30 to 90 seconds by plan and 128 MB per run.',
    '30 to 90 second timeout on paid plans, by plan',
    'Browserbase documents a 60 second timeout'
  ])('the guard allows "%s"', claim => {
    expect(claimsIn(claim)).toEqual([])
  })

  test('the scan reads every kind of file that holds copy', () => {
    const extensions = files =>
      [...new Set(files.map(file => path.extname(file)))].sort()
    const copy = fs
      .readdirSync(SRC, { recursive: true })
      .filter(file => path.extname(file) && !CAPTURED_DATA_OR_STYLES.test(file))
    expect(extensions(sourceFiles)).toEqual(extensions(copy))
  })

  test('the scan skips dated records and generated files', () => {
    expect(sourceFiles).not.toContain('content/fragments/changelog.md')
    expect(sourceFiles).not.toContain('components/pages/editor/monaco-dts.js')
  })

  test('no page states one limit for every paid plan', () => {
    const offenders = sourceFiles.flatMap(file =>
      claimsIn(fs.readFileSync(path.join(SRC, file), 'utf8')).map(
        claim => `${file}: ${claim}`
      )
    )
    expect(offenders).toEqual([])
  })
})
