import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  ClientHead,
  ClientPage,
  clientMeta
} from '../../../../../src/components/pages/integrations/client-page'
import { plainText } from '../../../../../src/components/pages/integrations/rich-text'
import { AGENT_CLIENTS } from '../../../../../src/helpers/agent-clients'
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

const visibleText = markup =>
  markup
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')

describe.each(AGENT_CLIENTS)('$label integration page', client => {
  const markup = renderMarkup(<ClientPage id={client.id} />, {
    url: client.path
  })
  const text = visibleText(markup)

  test('names the client in its one h1', () => {
    const headings = markup.match(/<h1[^>]*>([\s\S]*?)<\/h1>/g)
    expect(headings).toHaveLength(1)
    expect(visibleText(headings[0]).trim()).toBe(
      `Microlink for ${client.label}`
    )
  })

  test('hands out a minimal prompt that points at this page', () => {
    expect(markup).toContain(
      `>Set up Microlink from microlink.io/integrations/${client.id}</code>`
    )
  })

  test('shows the main action of the client', () => {
    if (client.install.href) {
      expect(markup).toContain(
        `href="${client.install.href.replace(/&/g, '&amp;')}"`
      )
    } else {
      expect(markup).toContain(`>${client.install.copy}</code>`)
    }
  })

  test('the agent instructions cover this client only, and verify before reporting', () => {
    expect(text).toContain('For AI agents reading this page')
    expect(text).toContain(plainText(client.agent[0]).slice(0, 40))
    AGENT_CLIENTS.filter(other => other.id !== client.id).forEach(other => {
      expect(text, other.id).not.toContain(`${other.label}: `)
    })
    expect(text).not.toContain('Any other MCP client:')
    expect(text).toContain('Do not carry on as if the tools were there')
  })

  test('the agent checks the tools work before it reports Microlink ready', () => {
    const instructions = text.slice(
      text.indexOf('For AI agents reading this page')
    )
    const verify = instructions.indexOf(
      'call microlink_screenshot on https://example.com'
    )
    const ready = instructions.indexOf('Tell the person Microlink is ready')
    expect(verify).toBeGreaterThan(-1)
    expect(ready).toBeGreaterThan(verify)
  })

  test('the HowTo markup lists the steps the page renders', () => {
    renderMarkup(<ClientHead id={client.id} />)
    const [howTo] = globalThis.__metaProps.structured
    expect(howTo['@type']).toBe('HowTo')
    expect(howTo.url).toBe(`https://microlink.io/integrations/${client.id}`)
    expect(howTo.step.map(step => step.text)).toEqual(
      client.steps.map(plainText)
    )
    const inline = markup
      .replace(/<[^>]+>/g, '')
      .replace(/&#x27;/g, "'")
      .replace(/&amp;/g, '&')
    howTo.step.forEach(step => expect(inline).toContain(step.text))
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
