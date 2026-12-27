import React from 'react'
import { expect, test, vi } from 'vitest'

import * as benchmark from '../../../src/pages/benchmarks/screenshot-api'
import * as providers from '../../../src/pages/embed/providers'
import * as linkPreview from '../../../src/pages/link-preview'
import * as markdownProduct from '../../../src/pages/markdown'
import * as metadata from '../../../src/pages/metadata'
import * as pdfProduct from '../../../src/pages/pdf'
import * as screenshotProduct from '../../../src/pages/screenshot'
import * as designMd from '../../../src/pages/tools/design-md'
import * as sharingDebugger from '../../../src/pages/tools/sharing-debugger'
import * as userAgents from '../../../src/pages/user-agents'
import * as sitemap from '../../../src/pages/tools/sitemap'
import * as embed from '../../../src/pages/embed'
import * as integrations from '../../../src/pages/integrations'
import * as n8n from '../../../src/pages/integrations/n8n'
import * as pricing from '../../../src/pages/pricing'
import * as embedUrl from '../../../src/pages/tools/embed-url'
import * as screenshot from '../../../src/pages/tools/website-screenshot'
import * as animated from '../../../src/pages/tools/website-screenshot/animated'
import * as bulk from '../../../src/pages/tools/website-screenshot/bulk'
import * as fullPage from '../../../src/pages/tools/website-screenshot/full-page'
import * as mobile from '../../../src/pages/tools/website-screenshot/mobile'
import * as pdf from '../../../src/pages/tools/website-to-pdf'
import * as pdfBulk from '../../../src/pages/tools/website-to-pdf/bulk'
import * as markdown from '../../../src/pages/tools/url-to-markdown'
import { headingsOf } from '../../utils/headings'
import { collapse, textOfMarkup } from '../../utils/faq-text'
import { renderMarkup } from '../../utils/render-markup'

vi.mock('styles/main.scss', () => ({}))
vi.mock('gatsby', async importOriginal => {
  const { default: healthcheck } = await import(
    '../../../data/healthcheck.json'
  )
  return {
    ...(await importOriginal()),
    graphql: () => null,
    useStaticQuery: () => ({
      allGitTimestampsModified: { nodes: [] },
      allSitePage: { nodes: [] },
      allHealthcheckJson: { edges: [{ node: healthcheck[0] }] },
      allOssJson: { edges: [] }
    })
  }
})
vi.mock('helpers/template', () => ({ template: code => code }))
vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/patterns/FunctionExampleCard', () => ({
  FunctionExampleCard: () => null
}))

vi.mock(
  'components/markdown/MultiCodeEditorInteractive',
  async importOriginal => {
    const { createElement } = await import('react')
    return {
      ...(await importOriginal()),
      MultiCodeEditorInteractive: () => createElement('div')
    }
  }
)

vi.mock('components/elements/Meta/Meta', () => ({
  default: ({ structured }) => {
    globalThis.__structured = structured
    return null
  }
}))

const PAGES_THAT_CANNOT_RENDER = ['/']

const PAGES_WITH_CODE_IN_ANSWERS = [['/user-agents', userAgents]]

const PAGES = [
  ['/benchmarks/screenshot-api', benchmark],
  ['/embed/providers', providers],
  ['/link-preview', linkPreview],
  ['/markdown', markdownProduct],
  ['/metadata', metadata],
  ['/pdf', pdfProduct],
  ['/screenshot', screenshotProduct],
  ['/tools/design-md', designMd],
  ['/tools/sharing-debugger', sharingDebugger],
  ['/tools/sitemap', sitemap],
  ['/embed', embed],
  ['/integrations', integrations],
  ['/integrations/n8n', n8n],
  ['/pricing', pricing],
  ['/tools/embed-url', embedUrl],
  ['/tools/website-screenshot', screenshot],
  ['/tools/website-screenshot/animated', animated],
  ['/tools/website-screenshot/bulk', bulk],
  ['/tools/website-screenshot/full-page', fullPage],
  ['/tools/website-screenshot/mobile', mobile],
  ['/tools/website-to-pdf', pdf],
  ['/tools/website-to-pdf/bulk', pdfBulk],
  ['/tools/url-to-markdown', markdown]
]

const CONTACT = /(Any questions? or issues?|Other questions)\?/
const NOTHING_OR_CONTACT = new RegExp(`^( ?${CONTACT.source}.*)?$`)

const faqOfPage = (url, Page) => {
  const [section] = renderMarkup(<Page />, { url }).match(
    /<section id="faq"[\s\S]*?<\/section>/
  )
  return section
}

const fromFaqToEndOfPage = (url, Page) => {
  const markup = renderMarkup(<Page />, { url })
  return markup.slice(markup.indexOf('<section id="faq"'))
}

const questionsInSchema = (url, Head) => {
  renderMarkup(<Head />, { url })
  return [globalThis.__structured]
    .flat()
    .flatMap(schema => schema['@graph'] ?? schema)
    .find(schema => schema['@type'] === 'FAQPage').mainEntity
}

test.each(PAGES)(
  '%s schema repeats each whole answer as the page words it',
  (url, { default: Page, Head }) => {
    const page = textOfMarkup(faqOfPage(url, Page))
    const schema = collapse(
      questionsInSchema(url, Head)
        .map(({ name, acceptedAnswer }) => `${name} ${acceptedAnswer.text}`)
        .join(' ')
    )
    const start = page.indexOf(schema)
    expect(start).toBeGreaterThan(-1)
    expect(page.slice(start + schema.length)).toMatch(NOTHING_OR_CONTACT)
  }
)

test.each([...PAGES, ...PAGES_WITH_CODE_IN_ANSWERS])(
  '%s schema lists every question but the contact one',
  (url, { default: Page, Head }) => {
    const shown = headingsOf(fromFaqToEndOfPage(url, Page))
      .map(({ text }) => textOfMarkup(text))
      .filter(text => text.endsWith('?') && !CONTACT.test(text))
    const published = questionsInSchema(url, Head)
      .map(({ name }) => collapse(name))
      .filter(name => !CONTACT.test(name))
    expect(published).toEqual(shown)
  }
)

test('every page that derives its FAQ schema is compared here or named as an exception', () => {
  const deriving = Object.entries(
    import.meta.glob('../../../src/pages/**/*.js', {
      eager: true,
      query: '?raw',
      import: 'default'
    })
  )
    .filter(([, source]) => source.includes('faqStructured('))
    .map(
      ([path]) =>
        path.replace('../../../src/pages', '').replace(/(\/index)?\.js$/, '') ||
        '/'
    )
  const compared = PAGES.map(([url]) => url).filter(url => url !== '/pricing')
  const known = [
    ...compared,
    ...PAGES_THAT_CANNOT_RENDER,
    ...PAGES_WITH_CODE_IN_ANSWERS.map(([url]) => url)
  ]
  expect(deriving.sort()).toEqual(known.sort())
})
