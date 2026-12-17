import React from 'react'
import { describe, expect, test } from 'vitest'

import { FAQ_ITEMS } from '../../../../../src/components/pages/integrations/faq'
import { AGENT_CLIENTS } from '../../../../../src/helpers/agent-clients'
import { renderMarkup } from '../../../../utils/render-markup'

const CLIENT_LABELS = AGENT_CLIENTS.map(({ label }) => label)

const supportedClients = FAQ_ITEMS.find(
  ({ question }) => question === 'Which AI clients are supported?'
)

const clientLinkLabels = markup =>
  [
    ...markup.matchAll(/<a[^>]*href="https:[^>]*>((?:(?!<\/a>)[\s\S])*)<\/a>/g)
  ].map(([, body]) => body.replace(/<[^>]+>/g, '').trim())

describe('integrations FAQ', () => {
  test('the supported clients text names every agent client, in order', () => {
    expect(supportedClients.text).toContain(
      `remote MCP server: ${CLIENT_LABELS.join(', ')} and more.`
    )
  })

  test('the supported clients answer links every agent client, in order', () => {
    const markup = renderMarkup(<>{supportedClients.answer}</>)
    expect(clientLinkLabels(markup)).toEqual(CLIENT_LABELS)
  })
})
