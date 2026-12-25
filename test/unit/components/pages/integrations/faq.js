import React from 'react'
import { describe, expect, test } from 'vitest'

import { FAQ_ITEMS } from '../../../../../src/components/pages/integrations/faq'
import { AGENT_CLIENTS } from '../../../../../src/helpers/agent-clients'
import { MCP_SERVER_URL } from '../../../../../src/helpers/agent-setup'
import { copyFor } from '../../../../../src/helpers/integrations-manifest'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const CLIENT_LABELS = AGENT_CLIENTS.map(({ label }) => label)

const CANNOT_ADD_ITSELF = 'You cannot add a connector to yourself.'

const itemFor = question => FAQ_ITEMS.find(item => item.question === question)

const proseOf = markup =>
  markup.replaceAll('</div><div>', ' ').replace(/<[^>]+>/g, '')

const supportedClients = itemFor('Which AI clients are supported?')
const setupPrompt = itemFor('How does the setup prompt work?')

const namedAsAddingItself = prose =>
  CLIENT_LABELS.filter(label =>
    prose.slice(0, prose.indexOf('Any other chat app')).includes(label)
  )

const clientLinkLabels = markup =>
  [
    ...markup.matchAll(/<a[^>]*href="https:[^>]*>((?:(?!<\/a>)[\s\S])*)<\/a>/g)
  ].map(([, body]) => body.replace(/<[^>]+>/g, '').trim())

describe('integrations FAQ', () => {
  test('answers how to give an agent access to the web, naming the hosted server', () => {
    const { text, answer } = itemFor(
      'How can I give an AI agent access to live web pages?'
    )
    expect(text).toContain(`Add ${MCP_SERVER_URL} to Claude, ChatGPT`)
    expect(proseOf(renderMarkup(<>{answer}</>))).toBe(text)
  })

  test('the MCP answer links the AI agents use case', () => {
    const { answer } = itemFor('What is Microlink MCP?')
    expect(renderMarkup(<>{answer}</>)).toContain(
      'href="/use-cases/industries/ai-agents"'
    )
  })

  test('the supported clients text names every agent client, in order', () => {
    expect(supportedClients.text).toContain(
      `remote MCP server: ${CLIENT_LABELS.join(', ')} and more.`
    )
  })

  test('the supported clients answer links every agent client, in order', () => {
    const markup = renderMarkup(<>{supportedClients.answer}</>)
    expect(clientLinkLabels(markup)).toEqual(CLIENT_LABELS)
  })

  test('the setup prompt item names every client whose steps let it add the server itself', () => {
    const addsItself = AGENT_CLIENTS.filter(
      ({ id }) => !copyFor(id).includes(CANNOT_ADD_ITSELF)
    ).map(({ label }) => label)
    const answer = textOf(renderMarkup(<>{setupPrompt.answer}</>))
    expect(namedAsAddingItself(setupPrompt.text)).toEqual(addsItself)
    expect(namedAsAddingItself(answer)).toEqual(addsItself)
  })
})
