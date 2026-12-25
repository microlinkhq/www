import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { plain } from '../../../../src/components/patterns/UseCaseStory/landing/inline-links'
import {
  INDUSTRIES,
  USE_CASES,
  VERTICALS,
  verticalUseCases
} from '../../../../src/components/patterns/UseCaseStory/use-cases'
import { renderMarkup } from '../../../utils/render-markup'

const meta = vi.hoisted(() => ({ props: undefined }))

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => {
    meta.props = props
    return null
  }
}))

const SITE_URL = 'https://microlink.io'
const INLINE_LINK = /\[[^\]]+\]\(([^)]+)\)/g
const OPENS_WITH_THE_PRODUCT = /^(the )?microlink\b/i

const pages = import.meta.glob('../../../../src/pages/use-cases/**/*.js')
const contents = import.meta.glob(
  '../../../../src/components/pages/use-cases/**/*.js'
)

const load = (modules, folder, name) =>
  modules[`../../../../src/${folder}/use-cases/${name}.js`]()

const landingOf = async ({ slug }) => {
  const { CONTENT } = await load(contents, 'components/pages', slug)
  return {
    slug,
    file: slug,
    title: CONTENT.hero.title,
    intro: CONTENT.hero.intro,
    head: CONTENT.head,
    cards: CONTENT.why.cards,
    schemaType: 'TechArticle'
  }
}

const industryOf = ({ slug, h1, intro, head, pipeline }) => ({
  slug,
  file: slug,
  title: h1,
  intro,
  head,
  cards: pipeline.cards,
  schemaType: 'WebPage'
})

const verticalOf = ({ slug, hub }) => ({
  slug,
  file: `${slug}/index`,
  title: hub.h1,
  intro: hub.intro,
  head: hub,
  schemaType: 'WebPage'
})

const ROUTES = [
  ...(await Promise.all(
    USE_CASES.filter(({ vertical }) => vertical).map(landingOf)
  )),
  ...INDUSTRIES.map(industryOf),
  ...VERTICALS.filter(({ slug }) => verticalUseCases(slug).length > 0).map(
    verticalOf
  )
]

const decode = html =>
  html
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

const visibleText = html =>
  decode(html.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ')

describe.each(ROUTES)(
  '/use-cases/$slug',
  ({ slug, file, title, intro, head, schemaType, cards = [] }) => {
    const url = `/use-cases/${slug}`

    test('opens with its own title and lead', async () => {
      const { default: Page } = await load(pages, 'pages', file)
      const [hero] = renderMarkup(<Page />, { url }).match(
        /<header[\s\S]*?<\/header>/
      )
      const [heading] = hero.match(/<h1[\s\S]*?<\/h1>/)
      const lead = hero.slice(hero.indexOf(heading) + heading.length)
      expect(visibleText(heading)).toBe(title)
      expect(visibleText(lead).startsWith(plain(intro))).toBe(true)
      for (const [, href] of intro.matchAll(INLINE_LINK)) {
        expect(lead).toContain(`href="${href}"`)
      }
    })

    test('renders the links of its why cards', async () => {
      const { default: Page } = await load(pages, 'pages', file)
      const markup = renderMarkup(<Page />, { url })
      for (const { body, note } of cards) {
        for (const [, href] of `${body} ${note}`.matchAll(INLINE_LINK)) {
          expect(markup).toContain(`href="${href}"`)
        }
      }
    })

    test('the lead says what the reader does, not what Microlink is', () => {
      expect(intro).not.toMatch(OPENS_WITH_THE_PRODUCT)
    })

    test('describes itself to search engines', async () => {
      const { Head } = await load(pages, 'pages', file)
      renderMarkup(<Head />, { url })
      expect(meta.props).toMatchObject({
        title: head.title,
        description: head.description,
        schemaType
      })
      const [first] = meta.props.structured
      expect(first['@id'].startsWith(`${SITE_URL}${url}#`)).toBe(true)
    })
  }
)

test('/use-cases/upscale-extracted-images opens with what the reader does', async () => {
  const { default: Page } = await load(
    pages,
    'pages',
    'upscale-extracted-images'
  )
  const markup = renderMarkup(<Page />, {
    url: '/use-cases/upscale-extracted-images'
  })
  expect(visibleText(markup)).toContain(
    'Get the main image of a URL with its dimensions from Microlink, and let Magnific upscale it with AI when it is too small for where it is going. Both steps run on hosted URLs, so nothing gets downloaded or re-uploaded in between.'
  )
})
