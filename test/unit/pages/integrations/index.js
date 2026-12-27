import React from 'react'
import { ServerStyleSheet } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import IntegrationsPage, { Head } from '../../../../src/pages/integrations'
import { Hero } from '../../../../src/components/pages/integrations/hero'
import { Clients } from '../../../../src/components/pages/integrations/clients'
import { DEVELOPER_TOOLS } from '../../../../src/components/pages/integrations/developer-tools'
import { AGENT_CLIENTS } from '../../../../src/helpers/agent-clients'
import { headingsOf } from '../../../utils/headings'
import { renderMarkup } from '../../../utils/render-markup'

vi.mock('components/elements/Heading', async importOriginal => {
  const actual = await importOriginal()
  const { compileCssProp } = await import('../../../utils/compile-css-prop')
  return { ...actual, ...compileCssProp(actual) }
})
vi.mock('components/patterns/Caption/Caption', async importOriginal => {
  const { compileCssProp } = await import('../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => {
    globalThis.__metaProps = props
    return null
  }
}))

const SITE_ORIGIN = 'https://microlink.io'
const PAGE_URL = `${SITE_ORIGIN}/integrations`
const CARD_LAYOUT = /<h3[\s>]/

const metaProps = () => {
  renderMarkup(<Head />, { url: '/integrations' })
  return globalThis.__metaProps
}

const structuredOf = type =>
  metaProps().structured.find(node => node['@type'] === type)

const itemList = () => structuredOf('CollectionPage').mainEntity.itemListElement

const pageMarkup = () =>
  renderMarkup(<IntegrationsPage />, { url: '/integrations' })

const cardHrefs = markup =>
  [
    ...markup.matchAll(
      /<a[^>]*href="([^"]+)"[^>]*>((?:(?!<\/a>)[\s\S])*)<\/a>/g
    )
  ]
    .filter(([, , body]) => CARD_LAYOUT.test(body))
    .map(([, href]) => href)

const absolute = href => `${SITE_ORIGIN}${href}`

const heroRules = (needle, tagName) => {
  const sheet = new ServerStyleSheet()
  const html = renderMarkup(sheet.collectStyles(<Hero />))
  const css = sheet.getStyleTags()
  sheet.seal()
  const at = html.indexOf(needle)
  const start = html.lastIndexOf(`<${tagName}`, at)
  const tag = html.slice(start, html.indexOf('>', start))
  return tag
    .match(/class="([^"]+)"/)[1]
    .split(' ')
    .flatMap(name =>
      [
        ...css.matchAll(
          new RegExp(`\\.${name}(?![\\w-])([^{]*)\\{([^}]*)\\}`, 'g')
        )
      ].map(match => match[2])
    )
    .join(' ')
}

const heroTitleRules = () => heroRules('Connect your agent', 'h1')
const heroLineRules = () => heroRules('>Microlink is the MCP connector', 'h2')

const visibleText = markup =>
  markup
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")

describe('integrations hub page', () => {
  test('has one h1 and leaves the main landmark to Layout', () => {
    const markup = pageMarkup()
    expect(markup.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(markup).not.toMatch(/<main[\s>]/)
  })

  test('the hero hands out the minimal setup prompt, with no technical detail', () => {
    const markup = pageMarkup()
    expect(markup).toContain('aria-label="Copy Microlink setup prompt"')
    expect(markup).toContain(
      '>Set up Microlink from microlink.io/integrations</code>'
    )
  })

  test('the ItemList names every rendered card, clients first, in order', () => {
    const hrefs = cardHrefs(pageMarkup())
    expect(hrefs.slice(0, AGENT_CLIENTS.length)).toEqual(
      AGENT_CLIENTS.map(client => client.path)
    )
    expect(itemList().map(({ url }) => url)).toEqual(hrefs.map(absolute))
    expect(itemList().map(({ position }) => position)).toEqual(
      hrefs.map((_, index) => index + 1)
    )
  })

  test('lists the developer tools and leaves the automation platforms out', () => {
    const urls = itemList().map(({ url }) => url)
    DEVELOPER_TOOLS.forEach(({ path }) =>
      expect(urls).toContain(`${SITE_ORIGIN}${path}`)
    )
    expect(visibleText(pageMarkup())).not.toMatch(/n8n|Zapier/)
  })

  test('the title and the hero line carry the MCP connector keyword', () => {
    expect(metaProps().title).toMatch(/^MCP Connector /)
    const headings = headingsOf(pageMarkup())
    const h1Index = headings.findIndex(({ level }) => level === 1)
    const heroLine = headings[h1Index + 1]
    expect(heroLine.level).toBe(2)
    expect(heroLine.text).toMatch(/\bMCP connector\b/)
    expect(heroLineRules()).toMatch(/text-wrap:\s*balance/)
  })

  test('the hero title uses the large layout width and balanced wrapping', () => {
    const rules = heroTitleRules()
    expect(rules).toMatch(/max-width:\s*960px/)
    expect(rules).toMatch(/text-wrap:\s*balance/)
  })

  test('the sections run from hero to FAQ in order', () => {
    const titles = headingsOf(pageMarkup()).map(({ text }) => text)
    const order = [
      'Connect your agent to the web',
      'MCP connectors for Claude, ChatGPT and other AI apps',
      'Bring the web to any AI agent',
      '100 use cases for the Microlink MCP connector',
      'Product Information',
      'For AI agents'
    ]
    expect(titles.filter(text => order.includes(text))).toEqual(order)
  })

  test('describes itself at /integrations, never at a retired path', () => {
    const meta = metaProps()
    const ids = meta.structured.map(node => node['@id']).filter(Boolean)
    expect(ids).toContain(PAGE_URL)
    expect(ids).toContain(`${PAGE_URL}#faq`)
    expect(JSON.stringify(meta)).not.toMatch(/\/integrations\/mcp|\/agents/)
    expect(meta.description).toMatch(/no API key/)
  })

  test('client cards sit one heading level under the section title', () => {
    const headings = headingsOf(renderMarkup(<Clients />))
    const levelOf = text =>
      headings.find(heading => heading.text === text)?.level
    expect(
      levelOf('MCP connectors for Claude, ChatGPT and other AI apps')
    ).toBe(2)
    AGENT_CLIENTS.forEach(client => {
      expect(levelOf(client.label), client.id).toBe(3)
    })
    expect(headings.some(heading => heading.level > 3)).toBe(false)
  })

  test('the FAQ has a section heading, so its questions do not sit under the examples', () => {
    const headings = headingsOf(pageMarkup())
    const faqHeading = headings.findIndex(
      heading => heading.text === 'Product Information'
    )
    expect(headings[faqHeading]?.level).toBe(2)
    expect(headings[faqHeading + 1]).toEqual({
      level: 3,
      text: 'What is Microlink MCP?'
    })
  })

  test('the FAQ markup answers every question the page renders', () => {
    const text = visibleText(pageMarkup())
    structuredOf('FAQPage').mainEntity.forEach(({ name }) => {
      expect(text).toContain(name)
    })
  })

  test('the clients answer renders every client its FAQ text names', () => {
    const answer = structuredOf('FAQPage').mainEntity.find(
      ({ name }) => name === 'Which AI clients are supported?'
    ).acceptedAnswer.text
    const named = answer.match(/server: (.+), and more\./)[1].split(', ')
    expect(named).toEqual(AGENT_CLIENTS.map(client => client.label))
    const markup = pageMarkup()
    named.forEach(client =>
      expect(markup, client).toContain(`/>${client}</span>`)
    )
  })

  test('the agent instructions cover every client and end in a verify step', () => {
    const text = visibleText(pageMarkup())
    expect(text).toContain('For AI agents')
    AGENT_CLIENTS.forEach(client => {
      expect(text, client.id).toContain(`${client.label}:`)
    })
    expect(text).toContain('Any other MCP client:')
    expect(text).toMatch(/Do not carry on as if the tools worked/)
  })

  test('no part of the page tells a visitor to install npx or paste an API key', () => {
    const text = visibleText(pageMarkup())
    expect(text).not.toMatch(
      /npx -y|MICROLINK_API_KEY|your-api-key|Needs an API key/
    )
    expect(text).not.toMatch(/(?<!about )80 ?%/i)
    const faqText = structuredOf('FAQPage')
      .mainEntity.map(entry => entry.acceptedAnswer.text)
      .join(' ')
    expect(faqText).not.toMatch(/npx -y|MICROLINK_API_KEY|Buy a key/)
    expect(faqText).toMatch(/No\. Your client opens a Microlink sign-in/)
  })
})
