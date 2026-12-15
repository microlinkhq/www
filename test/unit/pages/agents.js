import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import AgentsPage, { Head } from '../../../src/pages/agents'
import { Clients } from '../../../src/components/pages/agents/clients'
import { DEMO_VIDEO_URL } from '../../../src/components/pages/agents/constants'
import { CONNECT_GROUPS } from '../../../src/components/pages/home/hero/connect-options'
import { headingsOf } from '../../utils/headings'
import { renderMarkup } from '../../utils/render-markup'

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

const PAGE_URL = 'https://microlink.io/agents'

const metaProps = () => {
  renderMarkup(<Head />, { url: '/agents' })
  return globalThis.__metaProps
}

const pageMarkup = () => renderMarkup(<AgentsPage />, { url: '/agents' })

describe('agents page', () => {
  test('describes itself at /agents, never at the retired /integrations/mcp', () => {
    const meta = metaProps()
    const ids = meta.structured.map(node => node['@id']).filter(Boolean)
    expect(ids).toContain(PAGE_URL)
    expect(ids).toContain(`${PAGE_URL}#faq`)
    expect(JSON.stringify(meta)).not.toContain('/integrations/mcp')
    expect(meta.description).toMatch(/no API key/)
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
    const video = metaProps().structured.find(
      node => node['@type'] === 'VideoObject'
    )
    expect(video.contentUrl).toBe(DEMO_VIDEO_URL)
  })

  test('the FAQ markup answers every question the page renders', () => {
    const faq = metaProps().structured.find(node => node['@type'] === 'FAQPage')
    const markup = pageMarkup()
    faq.mainEntity.forEach(({ name }) => {
      expect(markup).toContain(name.replace(/'/g, '&#x27;'))
    })
  })

  test('the hero hands out the remote server URL to copy', () => {
    const markup = pageMarkup()
    expect(markup).toContain('aria-label="Microlink MCP server URL"')
    expect(markup).toContain('>https://mcp.microlink.io</code>')
  })

  test('every client has an anchor card, so /agents#cursor lands on it', () => {
    const markup = pageMarkup()
    ;[
      'claude',
      'chatgpt',
      'grok-bot',
      'claude-code',
      'codex',
      'cursor',
      'vscode',
      'gemini-cli'
    ].forEach(id => {
      expect(markup, id).toContain(`<article id="${id}"`)
    })
  })

  test('client cards sit one heading level under their group', () => {
    const headings = headingsOf(renderMarkup(<Clients />))
    const levelOf = text =>
      headings.find(heading => heading.text === text)?.level
    expect(levelOf('Pick your client')).toBe(2)
    expect(levelOf('AI chat apps')).toBe(3)
    expect(levelOf('Coding agents')).toBe(3)
    CONNECT_GROUPS.flatMap(group => group.clients).forEach(client => {
      expect(levelOf(client.label), client.id).toBe(4)
    })
  })

  test('the clients answer renders every client its FAQ text names', () => {
    const answer = metaProps()
      .structured.find(node => node['@type'] === 'FAQPage')
      .mainEntity.find(({ name }) => name === 'Which AI clients are supported?')
      .acceptedAnswer.text
    const named = answer.match(/server: (.+) and more\./)[1].split(', ')
    expect(named).toContain('Gemini CLI')
    const markup = pageMarkup()
    named.forEach(client =>
      expect(markup, client).toContain(`/>${client}</span>`)
    )
  })

  test('no part of the page tells a visitor to install npx or paste an API key', () => {
    const text = pageMarkup()
      .replace(/<[^>]+>/g, ' ')
      .replace(/&quot;/g, '"')
    expect(text).not.toMatch(
      /npx -y|MICROLINK_API_KEY|your-api-key|Needs an API key/
    )
    expect(text).not.toMatch(/(?<!about )80 ?%/i)
    const faqText = metaProps()
      .structured.find(node => node['@type'] === 'FAQPage')
      .mainEntity.map(entry => entry.acceptedAnswer.text)
      .join(' ')
    expect(faqText).not.toMatch(/npx -y|MICROLINK_API_KEY|Buy a key/)
    expect(faqText).toMatch(
      /Do I need an API key\?|No\. Your client opens a Microlink sign-in/
    )
  })
})
