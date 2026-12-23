import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import * as handinger from '../../../../src/pages/use-cases/customers/handinger'
import * as luckynote from '../../../../src/pages/use-cases/customers/luckynote'
import * as mymahi from '../../../../src/pages/use-cases/customers/mymahi'
import * as rAdvertising from '../../../../src/pages/use-cases/customers/r-advertising'
import * as techtailors from '../../../../src/pages/use-cases/customers/techtailors'
import {
  CUSTOMERS,
  customerPath
} from '../../../../src/components/patterns/CustomerStory/customers'
import { mountInFakeDom } from '../../../utils/fake-dom'
import { renderMarkup } from '../../../utils/render-markup'
import { sectionPaddings } from '../../../utils/story-sections'

const captured = vi.hoisted(() => ({ meta: undefined, signup: undefined }))

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => {
    captured.meta = props
    return null
  }
}))
vi.mock('components/patterns/CallToAction', () => ({
  CallToAction: props => {
    captured.signup = props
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

const PAGES = {
  handinger: {
    page: handinger,
    website: 'https://handinger.com',
    productHref: '/search',
    paddings: { usage: ['16px', '0px'], reasons: ['16px', '16px'] }
  },
  luckynote: {
    page: luckynote,
    website: 'https://luckynote.io',
    productHref: '/metadata',
    paddings: { usage: ['16px', '0px'], reasons: ['16px', '16px'] }
  },
  mymahi: {
    page: mymahi,
    website: 'https://mymahi.com',
    productHref: '/metadata',
    paddings: { usage: ['64px', '64px'], reasons: ['0px', '128px'] }
  },
  'r-advertising': {
    page: rAdvertising,
    website: 'https://r-advertising.com',
    productHref: '/screenshot',
    paddings: { usage: ['16px', '64px'], reasons: ['16px', '16px'] }
  },
  techtailors: {
    page: techtailors,
    website: 'https://techtailors.agency',
    productHref: '/link-preview',
    paddings: { usage: ['16px', '0px'], reasons: ['16px', '16px'] }
  }
}

const STORIES = CUSTOMERS.map(customer => ({
  customer,
  slug: customer.slug,
  ...PAGES[customer.slug]
}))

const withoutFinalStop = quote => quote.replace(/\.$/, '')

afterEach(() => {
  vi.unstubAllGlobals()
})

describe.each(STORIES)(
  '/use-cases/customers/$slug',
  ({
    customer,
    slug,
    page: { default: Page, Head },
    website,
    productHref,
    paddings
  }) => {
    const url = customerPath(slug)
    const mount = async run => {
      const dom = await mountInFakeDom(<Page />)
      await run(dom)
      await dom.unmount()
    }
    const linksTo = (dom, href) =>
      dom.all(node => node.nodeName === 'A' && node.attributes.href === href)

    test('introduces the customer with its own icon and name', async () => {
      await mount(dom => {
        const [header] = dom.all(node => node.nodeName === 'HEADER')
        const [icon] = dom.all(node => node.nodeName === 'IMG')
        expect(icon.attributes.src).toBe(customer.icon)
        expect(header.textContent.startsWith(customer.name)).toBe(true)
        expect(dom.text()).toContain(`About ${customer.name}`)
        expect(dom.text()).toContain(`Thank you to the ${customer.name} team`)
        expect(linksTo(dom, productHref)).toHaveLength(1)
      })
    })

    test('links the customer website from the visit line and the thanks logo', async () => {
      await mount(dom => {
        const [visit, logo, ...rest] = linksTo(dom, website)
        expect(rest).toEqual([])
        expect(visit.textContent).toBe(
          `Visit ${website.replace('https://', '')}`
        )
        expect(logo.firstChild.attributes.alt).toBe(customer.name)
        for (const link of [visit, logo]) {
          expect(link.attributes).toMatchObject({
            target: '_blank',
            rel: 'noopener'
          })
        }
      })
    })

    test('quotes the person the registry names', async () => {
      await mount(dom => {
        const [quote] = dom.all(node => node.nodeName === 'BLOCKQUOTE')
        const [caption] = dom.all(node => node.nodeName === 'FIGCAPTION')
        expect(quote.textContent).toContain(withoutFinalStop(customer.quote))
        expect(caption.textContent).toBe(
          `${customer.author}${customer.role} · ${customer.name}`
        )
        expect(caption.firstChild.attributes.src).toBe(customer.avatar)
      })
    })

    test('numbers its three reasons', async () => {
      await mount(dom => {
        expect(dom.text().match(/0\d · /g)).toEqual(['01 · ', '02 · ', '03 · '])
      })
    })

    test('offers every other story and not itself', async () => {
      await mount(dom => {
        const others = CUSTOMERS.filter(({ slug: other }) => other !== slug)
        const linked = CUSTOMERS.filter(
          ({ slug: other }) => linksTo(dom, customerPath(other)).length > 0
        )
        expect(linked).toEqual(others)
      })
    })

    test('counts sign-ups under its own slug', () => {
      renderMarkup(<Page />, { url })
      expect(captured.signup.cta).toBe(`use-cases-customers-${slug}:footer-cta`)
      expect(captured.signup.links).toEqual([
        { href: productHref, label: expect.stringMatching(/^Start /) }
      ])
    })

    test('keeps its own section spacing', () => {
      const [hero, about, usage, reasons, more, thanks, ...rest] =
        sectionPaddings(<Page />, { url })
      expect(rest).toEqual([])
      expect({ hero, about, usage, reasons, more, thanks }).toEqual({
        hero: ['16px', '16px'],
        about: ['16px', '0px'],
        ...paddings,
        more: ['16px', '16px'],
        thanks: ['0px', '16px']
      })
    })

    test('names the customer in the page title', () => {
      renderMarkup(<Head />, { url })
      expect(captured.meta.title.startsWith(`${customer.name}: `)).toBe(true)
      expect(captured.meta.schemaType).toBe('WebPage')
    })
  }
)
