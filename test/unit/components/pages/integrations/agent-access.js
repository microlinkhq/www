import React from 'react'
import { ServerStyleSheet } from 'styled-components'
import { describe, expect, test } from 'vitest'

import {
  AgentAccess,
  CopyPromptButtonView,
  MCP_LOCAL_DOCS_PATH
} from '../../../../../src/components/pages/integrations/agent-access'
import { CODING_AGENTS } from '../../../../../src/components/pages/integrations/agent-logos'
import { colors } from 'theme'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const styledOf = element => {
  const sheet = new ServerStyleSheet()
  const html = renderMarkup(sheet.collectStyles(element))
  const css = sheet.getStyleTags()
  sheet.seal()
  return { html, css }
}

const rulesFor = (css, classNames) =>
  classNames
    .map(name =>
      [
        ...css.matchAll(
          new RegExp(`\\.${name}(?![\\w-])([^{]*)\\{([^}]*)\\}`, 'g')
        )
      ]
        .map(match => match[2])
        .join(' ')
    )
    .join(' ')

const shellRules = (html, css, title) => {
  const at = html.indexOf(`>${title}</h3>`)
  const start = html.lastIndexOf('<div', at)
  const tag = html.slice(start, html.indexOf('>', start))
  return rulesFor(css, tag.match(/class="([^"]+)"/)[1].split(' '))
}

describe('integrations MCP section', () => {
  test('names every agent behind the logo stack', () => {
    const text = textOf(renderMarkup(<AgentAccess />))
    CODING_AGENTS.forEach(({ label }) => expect(text).toContain(label))
  })

  test('the copy button names the prompt, then says when the copy landed', () => {
    expect(renderMarkup(<AgentAccess />)).toContain('Copy agent prompt')
    const idle = renderMarkup(
      <CopyPromptButtonView copied={false} copy={() => {}} />
    )
    const copied = renderMarkup(<CopyPromptButtonView copied copy={() => {}} />)
    expect(idle).toContain('Copy agent prompt')
    expect(idle).not.toContain('Copied')
    expect(copied).toContain('>Copied</button>')
    expect(copied).toContain('Copied the setup prompt')
    expect(copied).not.toContain('Copy agent prompt')
  })

  test('the local server link points at a heading the docs have', async () => {
    const docs = await import(
      '../../../../../src/content/docs/api/getting-started/mcp.md?raw'
    )
    expect(MCP_LOCAL_DOCS_PATH.split('#')[1]).toBe('run-it-locally')
    expect(docs.default).toContain('## Run it locally')
  })

  test('the agent card is tinted and the product card is plain', () => {
    const { html, css } = styledOf(<AgentAccess />)
    const agent = shellRules(html, css, 'Microlink MCP for your agent')
    const product = shellRules(html, css, 'Microlink MCP for your product')
    expect(agent).toContain(colors.pinky)
    expect(agent).not.toContain(colors.white)
    expect(product).toContain(colors.white)
    expect(product).not.toContain(colors.pinky)
  })
})
