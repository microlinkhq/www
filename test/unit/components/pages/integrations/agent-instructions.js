import React from 'react'
import { describe, expect, test } from 'vitest'

import { AgentInstructions } from '../../../../../src/components/pages/integrations/agent-instructions'
import {
  HUB_COPY,
  copyFor
} from '../../../../../src/helpers/integrations-manifest'
import { htmlToMarkdown } from '../../../../../src/helpers/html-to-markdown'
import { renderMarkup } from '../../../../utils/render-markup'

const markdownOf = (props, url) =>
  htmlToMarkdown({
    html: `<main id="main-content">${renderMarkup(
      <AgentInstructions {...props} />
    )}</main>`,
    selectors: ['#main-content'],
    url
  })

describe('agent instructions', () => {
  test.each([
    [
      'a client page',
      copyFor('claude'),
      'https://microlink.io/integrations/claude'
    ],
    ['the hub', HUB_COPY, 'https://microlink.io/integrations']
  ])(
    'on %s, the markdown twin carries the agent copy verbatim, line breaks included',
    (_, copy, url) => {
      const markdown = markdownOf({ copy }, url)
      expect(markdown).toContain(`\n${copy}\n`)
    }
  )
})
