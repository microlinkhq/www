import React from 'react'
import { describe, expect, test } from 'vitest'

import { AgentInstructions } from '../../../../../src/components/pages/integrations/agent-instructions'
import {
  AGENT_CLIENTS,
  clientById
} from '../../../../../src/helpers/agent-clients'
import { agentCopy } from '../../../../../src/helpers/agent-copy'
import { htmlToMarkdown } from '../../../../../src/helpers/html-to-markdown'
import { renderMarkup } from '../../../../utils/render-markup'

const URL = 'https://microlink.io/integrations/claude'

const markdownOf = props =>
  htmlToMarkdown({
    html: `<main id="main-content">${renderMarkup(
      <AgentInstructions {...props} />
    )}</main>`,
    selectors: ['#main-content'],
    url: props.url
  })

describe('agent instructions', () => {
  test.each([
    ['a client page', { clients: [clientById('claude')], url: URL }],
    [
      'the hub',
      { clients: AGENT_CLIENTS, url: 'https://microlink.io/integrations' }
    ]
  ])(
    'on %s, the markdown twin carries the agent copy verbatim, line breaks included',
    (_, props) => {
      const markdown = markdownOf(props)
      expect(markdown).toContain(`\n${agentCopy(props)}\n`)
    }
  )
})
