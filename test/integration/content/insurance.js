import { readFileSync } from 'fs'
import path from 'path'
import { describe, expect, test } from 'vitest'

const ROOT = path.resolve(__dirname, '../../..')
const PAGE = readFileSync(path.join(ROOT, 'src/content/insurance.md'), 'utf8')
const FOOTER = readFileSync(
  path.join(ROOT, 'src/components/patterns/Footer/Footer.js'),
  'utf8'
)

const POLICY_PERIOD =
  /\*\*Policy period\*\*: (\d{1,2} \w+ \d{4}) to (\d{1,2} \w+ \d{4})/
const CERTIFICATE_MAILTO =
  /<Link href=\{INSURANCE_MAILTO\}><Email children='hello@microlink\.io' \/><\/Link>/
const BARE_EMAIL = /(?<!['=:])\bhello@microlink\.io\b(?![?'])/

const policyPeriod = () => {
  const [, start, end] = PAGE.match(POLICY_PERIOD)
  return { start: new Date(`${start} UTC`), end: new Date(`${end} UTC`) }
}

describe('/insurance', () => {
  test('states a policy period that parses to real dates', () => {
    const { start, end } = policyPeriod()
    expect(Number.isNaN(start.getTime())).toBe(false)
    expect(Number.isNaN(end.getTime())).toBe(false)
    expect(end.getTime()).toBeGreaterThan(start.getTime())
  })

  test('the policy period has not expired, so the page still tells the truth', () => {
    const { end } = policyPeriod()
    const endOfLastCoveredDay = end.getTime() + 24 * 60 * 60 * 1000
    expect(
      Date.now(),
      'The insurance policy on /insurance has expired: update src/content/insurance.md with the renewed certificate'
    ).toBeLessThan(endOfLastCoveredDay)
  })

  test('requests the certificate through a prefilled mailto with a wrapped email', () => {
    expect(PAGE).toMatch(CERTIFICATE_MAILTO)
    expect(PAGE).not.toMatch(BARE_EMAIL)
  })

  test('keeps the cyber limit separate from the shared liability limit', () => {
    expect(PAGE).toContain(
      '**Cyber insurance**: €2,000,000 aggregate per policy period.'
    )
    expect(PAGE).toContain(
      '**Professional indemnity and general liability**: €2,000,000 aggregate per policy period, shared.'
    )
  })

  test('renders the certificate request card near the top', () => {
    expect(PAGE).toContain(
      "import { RequestCertificateCta } from 'components/pages/insurance/request-cta'"
    )
    expect(PAGE.indexOf('<RequestCertificateCta />')).toBeLessThan(
      PAGE.indexOf('## At a glance')
    )
  })

  test('is linked from the footer legal group', () => {
    expect(FOOTER).toContain("{ label: 'Insurance', href: '/insurance' }")
  })
})
