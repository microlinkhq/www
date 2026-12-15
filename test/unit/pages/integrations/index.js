import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import IntegrationsPage, { Head } from '../../../../src/pages/integrations'
import { Clients } from '../../../../src/components/pages/integrations/clients'
import { DEMO_VIDEO_URL } from '../../../../src/components/pages/integrations/constants'
import { AGENT_CLIENTS } from '../../../../src/helpers/agent-clients'
import { headingsOf } from '../../../utils/headings'
import { renderMarkup } from '../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/Video/Video', () => ({ default: () => null }))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => {
    globalThis.__metaProps = props
    return null
  }
}))

const SITE_ORIGIN = 'https://microlink.io'
const PAGE_URL = `${SITE_ORIGIN}/integrations`
const CARD_MARKERS = /Set it up|Explore integration/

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
    .filter(([, , body]) => CARD_MARKERS.test(body))
    .map(([, href]) => href)

const absolute = href =>
  href.startsWith('http') ? href : `${SITE_ORIGIN}${href}`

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
    expect(markup).toContain('aria-label="Microlink setup prompt"')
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

  test('links the automation platforms where Microlink is listed', () => {
    const urls = itemList().map(({ url }) => url)
    expect(urls).toContain('https://zapier.com/apps/microlink/integrations')
    expect(urls).toContain(`${SITE_ORIGIN}/integrations/n8n`)
  })

  test('describes itself at /integrations, never at a retired path', () => {
    const meta = metaProps()
    const ids = meta.structured.map(node => node['@id']).filter(Boolean)
    expect(ids).toContain(PAGE_URL)
    expect(ids).toContain(`${PAGE_URL}#faq`)
    expect(JSON.stringify(meta)).not.toMatch(/\/integrations\/mcp|\/agents/)
    expect(meta.description).toMatch(/no API key/)
  })

  test('client cards sit one heading level under their group', () => {
    const headings = headingsOf(renderMarkup(<Clients />))
    const levelOf = text =>
      headings.find(heading => heading.text === text)?.level
    expect(levelOf('Pick your client')).toBe(2)
    expect(levelOf('AI chat apps')).toBe(3)
    expect(levelOf('Coding agents')).toBe(3)
    AGENT_CLIENTS.forEach(client => {
      expect(levelOf(client.label), client.id).toBe(4)
    })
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

  test('the video markup describes the video the demo plays', () => {
    expect(structuredOf('VideoObject').contentUrl).toBe(DEMO_VIDEO_URL)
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
    const named = answer.match(/server: (.+) and more\./)[1].split(', ')
    expect(named).toContain('Gemini CLI')
    const markup = pageMarkup()
    named.forEach(client =>
      expect(markup, client).toContain(`/>${client}</span>`)
    )
  })

  test('the agent instructions cover every client and end in a verify step', () => {
    const text = visibleText(pageMarkup())
    expect(text).toContain('For AI agents reading this page')
    AGENT_CLIENTS.forEach(client => {
      expect(text, client.id).toContain(`${client.label}:`)
    })
    expect(text).toContain('Any other MCP client:')
    expect(text).toMatch(/Do not carry on as if the tools were there/)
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
