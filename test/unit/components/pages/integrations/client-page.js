import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  ClientHead,
  ClientPage,
  clientMeta
} from '../../../../../src/components/pages/integrations/client-page'
import { AGENT_CLIENTS } from '../../../../../src/helpers/agent-clients'
import {
  BEFORE_CONNECTING,
  CAPABILITIES,
  DATA_ACCESS,
  EXAMPLE_PROMPTS,
  LISTING_INTRO
} from '../../../../../src/helpers/mcp-listing'
import { headingsOf } from '../../../../utils/headings'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/Meta/Meta', () => ({
  default: props => {
    globalThis.__metaProps = props
    return null
  }
}))

const TITLE_MAX = 60
const DESCRIPTION_MAX = 160
const SECTION_TITLES = [
  'What it can do',
  'Try it',
  'What it can access',
  'For AI agents reading this page'
]

const visibleText = markup =>
  markup
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')

const inlineText = markup =>
  markup
    .replace(/<[^>]+>/g, '')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')

describe.each(AGENT_CLIENTS)('$label integration page', client => {
  const markup = renderMarkup(<ClientPage id={client.id} />, {
    url: client.path
  })
  const text = visibleText(markup)
  const inline = inlineText(markup)

  test('names the client in its one h1, under the listing one-liner', () => {
    const headings = markup.match(/<h1[^>]*>([\s\S]*?)<\/h1>/g)
    expect(headings).toHaveLength(1)
    expect(visibleText(headings[0]).trim()).toBe(
      `Microlink for ${client.label}`
    )
    expect(inline).toContain(
      `Let ${client.label} use the web: read any page, capture screenshots and PDFs, and turn URLs into structured data.`
    )
  })

  test('the hero hands out only the prompt for this page, with no install button', () => {
    expect(text).toContain(`Paste this into ${client.label}`)
    expect(markup).toContain(
      `>Set up Microlink from microlink.io/integrations/${client.id}</code>`
    )
    const hero = markup.slice(0, markup.indexOf('</section>'))
    expect(hero).not.toMatch(/<a |<button(?![^>]*codecopy)/)
    expect(hero).not.toMatch(/claude\.ai\/customize|cursor:\/\/|vscode\.dev/)
    expect(text).not.toContain('Set it up')
  })

  test('sections follow the directory listing, in order', () => {
    const titles = headingsOf(markup)
      .filter(heading => heading.level === 2)
      .map(heading => heading.text)
    expect(titles.filter(title => SECTION_TITLES.includes(title))).toEqual(
      SECTION_TITLES
    )
  })

  test('renders the directory description, every capability and example prompt', () => {
    expect(inline).toContain(LISTING_INTRO)
    CAPABILITIES.forEach(({ name, text: line }) => {
      expect(inline, name).toContain(name)
      expect(inline, name).toContain(line)
    })
    EXAMPLE_PROMPTS.forEach(({ prompt, tool }) => {
      expect(inline, tool).toContain(`“${prompt}”`)
      expect(inline, tool).toContain(tool)
    })
    DATA_ACCESS.forEach(sentence => expect(inline).toContain(sentence))
    expect(inline).toContain(BEFORE_CONNECTING)
  })

  test('the agent instructions say where the agent is, cover this client only, and verify before reporting', () => {
    expect(text).toContain(
      `You are reading https://microlink.io/integrations/${client.id}.`
    )
    expect(text).toMatch(/never enter their credentials for them/)
    client.notes.forEach(note =>
      expect(inline).toContain(note.replace(/\*\*|`/g, ''))
    )
    AGENT_CLIENTS.filter(other => other.id !== client.id).forEach(other => {
      expect(text, other.id).not.toContain(`${other.label}: `)
    })
    expect(text).not.toContain('Any other MCP client:')
    expect(text).toContain('Do not carry on as if the tools were there')
    expect(text).toContain('MCP endpoint: https://mcp.microlink.io')
  })

  test('the structured data describes the page it renders', () => {
    renderMarkup(<ClientHead id={client.id} />)
    const [app] = globalThis.__metaProps.structured
    expect(app['@type']).toBe('SoftwareApplication')
    expect(app.url).toBe(`https://microlink.io/integrations/${client.id}`)
    expect(app.featureList).toEqual(CAPABILITIES.map(({ name }) => name))
    app.featureList.forEach(name => expect(inline).toContain(name))
  })

  test('title and description fit the search snippet', () => {
    const { title, description } = clientMeta(client)
    expect(title.length).toBeLessThanOrEqual(TITLE_MAX)
    expect(description.length).toBeLessThanOrEqual(DESCRIPTION_MAX)
    expect(description).toMatch(/no API key/)
  })

  test('never tells the visitor to install npx or paste an API key', () => {
    expect(text).not.toMatch(/npx|MICROLINK_API_KEY|your-api-key/)
  })
})
