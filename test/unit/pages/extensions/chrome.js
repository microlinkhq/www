import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import * as sharingDebugger from '../../../../src/pages/extensions/chrome/sharing-debugger'
import * as websitePdf from '../../../../src/pages/extensions/chrome/website-pdf'
import * as websiteScreenshot from '../../../../src/pages/extensions/chrome/website-screenshot'
import { EXTENSIONS } from '../../../../src/components/patterns/ExtensionStory/extensions'
import { trackEvent } from '../../../../src/helpers/gtag'
import { KEYLESS_REQUESTS_PER_DAY } from '../../../../src/helpers/free-tier'
import { DEFAULT_PLAN } from '../../../../src/helpers/pro-plans'
import { mountInFakeDom } from '../../../utils/fake-dom'
import { renderMarkup } from '../../../utils/render-markup'
import { sectionPaddings } from '../../../utils/story-sections'

const meta = vi.hoisted(() => ({ props: undefined }))

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => {
    meta.props = props
    return null
  }
}))
vi.mock(
  'components/patterns/CustomerStory/primitives',
  async importOriginal => {
    const { markSections } = await import('../../../utils/story-sections')
    return markSections(await importOriginal())
  }
)

const COMPACT_SECTIONS = [
  ['16px', '16px'],
  ['32px', '0px'],
  ['16px', '16px'],
  ['0px', '16px'],
  ['0px', '16px']
]

const EVEN_SECTIONS = [
  ['16px', '32px'],
  ['32px', '32px'],
  ['32px', '32px'],
  ['32px', '32px'],
  ['32px', '32px']
]

const PAGES = [
  {
    slug: 'chrome/sharing-debugger',
    page: sharingDebugger,
    unit: 'checks',
    tryHref: '/tools/sharing-debugger',
    paddings: EVEN_SECTIONS
  },
  {
    slug: 'chrome/website-pdf',
    page: websitePdf,
    unit: 'conversions',
    tryHref: '/tools/website-to-pdf',
    paddings: COMPACT_SECTIONS
  },
  {
    slug: 'chrome/website-screenshot',
    page: websiteScreenshot,
    unit: 'screenshots',
    tryHref: '/tools/website-screenshot',
    paddings: COMPACT_SECTIONS
  }
].map(entry => ({
  ...entry,
  extension: EXTENSIONS.find(({ slug }) => slug === entry.slug)
}))

beforeEach(() => {
  trackEvent.mockClear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

test('every extension in the registry has its page under test', () => {
  expect(PAGES.map(({ slug }) => slug).sort()).toEqual(
    EXTENSIONS.map(({ slug }) => slug).sort()
  )
})

describe.each(PAGES)(
  '/extensions/$slug',
  ({ page: { default: Page, Head }, extension, unit, tryHref, paddings }) => {
    const url = extension.href

    test('both install buttons open the store and count the install', async () => {
      const dom = await mountInFakeDom(<Page />)
      const buttons = dom.all(
        node => node.attributes.href === extension.storeUrl
      )
      expect(buttons.map(button => button.textContent)).toEqual([
        'Add to Chrome',
        'Add to Chrome'
      ])
      for (const button of buttons) await dom.click(button)
      expect(trackEvent.mock.calls).toEqual([
        [extension.eventName],
        [extension.eventName]
      ])
      await dom.unmount()
    })

    test('links to the online tool, the API and its pricing', () => {
      const markup = renderMarkup(<Page />, { url })
      expect(markup).toContain(`href="${tryHref}"`)
      expect(markup).toContain(`href="${extension.apiHref}"`)
      expect(markup).toContain(`href="${extension.apiHref}#pricing"`)
      expect(markup).toContain(`Explore the ${extension.category}`)
    })

    test('states the free and paid volume in its own unit', async () => {
      const dom = await mountInFakeDom(<Page />)
      expect(dom.text()).toContain(
        `includes ${KEYLESS_REQUESTS_PER_DAY} ${unit} per day.`
      )
      expect(dom.text()).toContain(
        `unlocks ${DEFAULT_PLAN.reqsPerMonth} ${unit} per month on the ${DEFAULT_PLAN.name} plan`
      )
      await dom.unmount()
    })

    test('keeps its own section spacing', () => {
      expect(sectionPaddings(<Page />, { url })).toEqual(paddings)
    })

    test('describes the extension to search engines', () => {
      renderMarkup(<Head />, { url })
      const [schema] = meta.props.structured
      expect(meta.props.schemaType).toBe('SoftwareApplication')
      expect(schema).toMatchObject({
        '@type': 'SoftwareApplication',
        '@id': `https://microlink.io${url}`,
        name: extension.fullName,
        url: `https://microlink.io${url}`,
        installUrl: extension.storeUrl,
        operatingSystem: 'Chrome',
        offers: {
          price: '0',
          priceCurrency: 'EUR',
          description: `Free to install. ${KEYLESS_REQUESTS_PER_DAY} ${unit} per day included, no account required`
        }
      })
    })
  }
)

test('only the sharing debugger states its version under the install button', () => {
  const stating = PAGES.filter(({ page: { default: Page }, extension }) =>
    renderMarkup(<Page />, { url: extension.href }).includes('Version 1.0.0')
  )
  expect(stating.map(({ slug }) => slug)).toEqual(['chrome/sharing-debugger'])
})

test('only the sharing debugger publishes its version and permissions', () => {
  const published = PAGES.filter(({ page: { Head }, extension }) => {
    renderMarkup(<Head />, { url: extension.href })
    const [schema] = meta.props.structured
    return schema.softwareVersion && schema.permissions && schema.featureList
  })
  expect(published.map(({ slug }) => slug)).toEqual(['chrome/sharing-debugger'])
})
