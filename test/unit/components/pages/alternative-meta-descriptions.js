import { describe, expect, test, vi } from 'vitest'
import { MAX_LENGTH, MIN_LENGTH } from '../../../utils/meta-description'

vi.mock('helpers/template', () => ({ template: value => value }))

const ALTERNATIVE_PAGES = [
  'apiflash',
  'browserbase',
  'clearbit',
  'cloudflare',
  'context-dev',
  'convertapi',
  'docraptor',
  'embedly',
  'firecrawl',
  'gotenberg',
  'iframely',
  'jina-reader',
  'linkpreview',
  'opengraph',
  'pdfcrowd',
  'pdfshift',
  'playwright',
  'puppeteer',
  'renderkit',
  'scraperapi',
  'scrapingbee',
  'screenshotapi',
  'screenshotlayer',
  'screenshotmachine',
  'screenshotone',
  'serpapi',
  'thumio',
  'url2png',
  'urlbox'
]

const modules = import.meta.glob(
  '../../../../src/components/pages/{apiflash,browserbase,clearbit,cloudflare,context-dev,convertapi,docraptor,embedly,firecrawl,gotenberg,iframely,jina-reader,linkpreview,opengraph,pdfcrowd,pdfshift,playwright,puppeteer,renderkit,scraperapi,scrapingbee,screenshotapi,screenshotlayer,screenshotmachine,screenshotone,serpapi,thumio,url2png,urlbox}/shared.js',
  { eager: true }
)

const DESCRIPTIONS = Object.entries(modules).map(([path, page]) => [
  path.split('/').at(-2),
  page.META.description
])

describe('alternative page search descriptions', () => {
  test('cover every alternative page', () => {
    expect(DESCRIPTIONS.map(([slug]) => slug).sort()).toEqual(ALTERNATIVE_PAGES)
  })

  test.each(DESCRIPTIONS)(
    '%s has between 70 and 160 characters',
    (slug, description) => {
      expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
      expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
    }
  )

  test.each(DESCRIPTIONS)('%s has no em dash', (slug, description) => {
    expect(description).not.toContain('—')
  })

  test('are unique', () => {
    const descriptions = DESCRIPTIONS.map(([, description]) => description)
    expect(new Set(descriptions).size).toBe(descriptions.length)
  })
})
