import React from 'react'
import { describe, expect, test } from 'vitest'

import { Hero } from '../../../../../src/components/pages/integrations/hero'
import {
  MCP_SERVER_URL,
  SETUP_PROMPT
} from '../../../../../src/helpers/agent-setup'
import { renderMarkup } from '../../../../utils/render-markup'

describe('integrations hero', () => {
  test('offers both ways to connect, each as one copy button', () => {
    const html = renderMarkup(<Hero />)
    expect(html.match(/<button[\s>]/g)).toHaveLength(2)
    expect(html).toContain(`>${SETUP_PROMPT}</code>`)
    expect(html).toContain(`>${MCP_SERVER_URL}</code>`)
    expect(html.match(/<li[\s>]/g)).toHaveLength(3)
    expect(html).not.toContain('<a ')
  })
})
