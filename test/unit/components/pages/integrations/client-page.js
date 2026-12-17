import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  ClientHead,
  ClientPage,
  clientMeta
} from '../../../../../src/components/pages/integrations/client-page'
import { AGENT_CLIENTS } from '../../../../../src/helpers/agent-clients'
import {
  CAPABILITIES,
  copyFor
} from '../../../../../src/helpers/integrations-manifest'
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

const inlineText = markup =>
  markup
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')

describe.each(AGENT_CLIENTS)('$label integration page', client => {
  const markup = renderMarkup(<ClientPage id={client.id} />, {
    url: client.path
  })
  const inline = inlineText(markup)

  test('is two blocks: the prompt for people, then the copy for agents', () => {
    const headings = headingsOf(markup)
    expect(headings.filter(heading => heading.level === 1)).toEqual([
      { level: 1, text: `Microlink for ${client.label}` }
    ])
    expect(inline).toContain(
      `Let ${client.label} use the web: read any page, capture screenshots and PDFs, and turn URLs into structured data.`
    )
    expect(headings).toContainEqual({
      level: 2,
      text: 'For AI agents'
    })
    expect(markup.match(/<section[\s>]/g)).toHaveLength(2)
  })

  test('the human block is only the prompt for this page, with no install button', () => {
    const hero = markup.slice(0, markup.indexOf('</section>'))
    expect(inlineText(hero)).toContain(`Paste this into ${client.label}`)
    expect(hero).toContain(
      `>Set up Microlink from microlink.io/integrations/${client.id}</code>`
    )
    expect(hero).not.toMatch(/<a /)
    expect(hero.match(/<button[\s>]/g)).toHaveLength(1)
    expect(hero).toContain(
      `aria-label="Copy Microlink setup prompt for ${client.label}"`
    )
  })

  test('the agent block renders the agent copy for this page inside a terminal', () => {
    const agents = markup.slice(markup.indexOf('id="for-agents"'))
    expect(agents).toContain('microlink.io</div>')
    expect(agents).not.toContain('codecopy')
    expect(copyFor(client.id)).toMatch(
      new RegExp(
        `^You are reading https://microlink\\.io/integrations/${client.id}\\.`
      )
    )
    expect(inlineText(agents)).toContain(copyFor(client.id))
  })

  test('the structured data describes the page it renders', () => {
    renderMarkup(<ClientHead id={client.id} />)
    const [app] = globalThis.__metaProps.structured
    expect(app['@type']).toBe('SoftwareApplication')
    expect(app.url).toBe(`https://microlink.io/integrations/${client.id}`)
    expect(app).not.toHaveProperty('operatingSystem')
    expect(app.featureList).toEqual(CAPABILITIES.map(({ name }) => name))
    app.featureList.forEach(name => expect(inline).toContain(name))
  })

  test('title and description fit the search snippet', () => {
    const { title, description } = clientMeta(client)
    expect(title.length).toBeLessThanOrEqual(TITLE_MAX)
    expect(description.length).toBeLessThanOrEqual(DESCRIPTION_MAX)
    expect(description).toMatch(/no API key/)
  })
})
