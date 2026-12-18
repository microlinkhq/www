import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  AgentAccess,
  CopyPromptButtonView,
  MCP_LOCAL_DOCS_PATH
} from '../../../../../src/components/pages/integrations/agent-access'
import { CODING_AGENTS } from '../../../../../src/components/pages/integrations/agent-logos'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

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
})
