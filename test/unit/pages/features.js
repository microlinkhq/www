import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  FEATURES,
  FEATURE_TOC
} from '../../../src/components/patterns/FeatureStory/features'
import { renderMarkup, textOf } from '../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => <main>{children}</main>
}))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => (
    <script dangerouslySetInnerHTML={{ __html: JSON.stringify(props) }} />
  )
}))

const pages = import.meta.glob('../../../src/pages/features/*.js')
const loadPage = slug => pages[`../../../src/pages/features/${slug}.js`]()
const loadContent = slug =>
  import(`../../../src/components/pages/${slug}/shared.js`)

const textOfPage = html =>
  plain(html.replaceAll('&#x27;', "'").replaceAll('&amp;', '&'))

const bespokeModules = import.meta.glob(
  '../../../src/components/pages/*/{*-visual,compare,examples,overview,providers}.js'
)
const loadBespoke = slug =>
  Promise.all(
    Object.entries(bespokeModules)
      .filter(([file]) => file.includes(`/pages/${slug}/`))
      .map(([, load]) => load())
  )

const matches = (html, pattern) =>
  Array.from(html.matchAll(pattern), ([, match]) => match)

const plain = text => textOf(text.replaceAll('\u00a0', ' ')).trim()

describe.each(FEATURES.map(({ slug }) => slug))('/features/%s', slug => {
  test('shows every section its content defines', async () => {
    const { default: Page } = await loadPage(slug)
    const content = await loadContent(slug)
    const html = renderMarkup(<Page />)
    const text = textOfPage(html)

    const titles = [
      content.HERO,
      content.OVERVIEW,
      content.HOW,
      content.PARAMS,
      content.EXAMPLES,
      content.RELATED,
      content.RELATED_USE_CASES
    ]
      .filter(Boolean)
      .map(({ title }) => title)
    const positions = titles.map(title => text.indexOf(plain(title)))

    expect(positions).not.toContain(-1)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })

  test('links its table of contents to sections on the page', async () => {
    const { default: Page } = await loadPage(slug)
    const { TOC = FEATURE_TOC } = await loadContent(slug)
    const html = renderMarkup(<Page />)
    const toc = matches(html, /href="#([^"]+)" data-active/g)

    expect(toc).toEqual(TOC.map(({ id }) => id))
    expect(toc.filter(id => !html.includes(`id="${id}"`))).toEqual([])
  })

  test('renders the components only its folder has', async () => {
    const { default: Page } = await loadPage(slug)
    const { EXAMPLES } = await loadContent(slug)
    const html = renderMarkup(<Page />)
    const modules = await loadBespoke(slug)

    for (const Component of modules.flatMap(Object.values)) {
      expect(html).toContain(renderMarkup(<Component {...EXAMPLES} />))
    }
  })

  test('answers every question on the page', async () => {
    const { default: Page } = await loadPage(slug)
    const { FAQ_ITEMS } = await loadContent(slug)
    const text = textOfPage(renderMarkup(<Page />))

    expect(
      FAQ_ITEMS.filter(({ question }) => !text.includes(plain(question)))
    ).toEqual([])
  })

  test('describes itself and its questions to search engines', async () => {
    const { Head } = await loadPage(slug)
    const { META, FAQ_ITEMS } = await loadContent(slug)
    const head = renderMarkup(<Head />)
    const { structured, ...meta } = JSON.parse(head.match(/>(.*)<\/script>/)[1])

    expect(meta).toMatchObject({ ...META, schemaType: 'WebPage' })
    expect(structured[0].mainEntity.map(({ name }) => name)).toEqual(
      FAQ_ITEMS.map(({ question }) => question)
    )
  })
})
