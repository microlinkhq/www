import React from 'react'
import { ServerStyleSheet } from 'styled-components'
import { describe, expect, test } from 'vitest'

import { ConnectCard } from '../../../../../src/components/pages/integrations/connect-card'
import { Hero } from '../../../../../src/components/pages/integrations/hero'
import {
  MCP_SERVER_URL,
  SETUP_PROMPT
} from '../../../../../src/helpers/agent-setup'
import { colors } from 'theme'
import { renderMarkup } from '../../../../utils/render-markup'

const styledOf = element => {
  const sheet = new ServerStyleSheet()
  const html = renderMarkup(sheet.collectStyles(element))
  const css = sheet.getStyleTags()
  sheet.seal()
  return { html, css }
}

const restingRulesFor = (css, classNames) =>
  classNames
    .map(name =>
      [...css.matchAll(new RegExp(`\\.${name}(?![\\w-])\\{([^}]*)\\}`, 'g'))]
        .map(match => match[1])
        .join(' ')
    )
    .join(' ')

const restingButtonRules = (html, css, value) => {
  const at = html.indexOf(`>${value}</code>`)
  const start = html.lastIndexOf('<button', at)
  const tag = html.slice(start, html.indexOf('>', start))
  return restingRulesFor(css, tag.match(/class="([^"]+)"/)[1].split(' '))
}

describe('integrations hero', () => {
  test('offers both ways to connect, each as one copy button', () => {
    const html = renderMarkup(<Hero />)
    expect(html.match(/<button[\s>]/g)).toHaveLength(2)
    expect(html).toContain(`>${SETUP_PROMPT}</code>`)
    expect(html).toContain(`>${MCP_SERVER_URL}</code>`)
    expect(html.match(/<li[\s>]/g)).toHaveLength(3)
    expect(html).not.toContain('<a ')
  })

  test('the setup prompt is the highlighted field and the server URL is the plain one', () => {
    const { html, css } = styledOf(<ConnectCard />)
    const prompt = restingButtonRules(html, css, SETUP_PROMPT)
    const server = restingButtonRules(html, css, MCP_SERVER_URL)
    expect(prompt).toContain(`background-color:${colors.white}`)
    expect(prompt).toContain(`border-color:${colors.link}`)
    expect(prompt).not.toContain(colors.black20)
    expect(prompt).not.toContain(colors.pinky)
    expect(server).toContain(`background-color:${colors.white}`)
    expect(server).toContain(`border-color:${colors.black20}`)
    expect(server).not.toContain(colors.pinky)
  })
})
