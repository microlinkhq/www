import { describe, expect, test } from 'vitest'

import {
  AGENT_TASK,
  agentPromptFor,
  agentUrlPrompt
} from '../../../src/helpers/agent-prompt'

describe('agent prompt', () => {
  test('a URL prompt names the product task, the URL, the remote server and the agents page', () => {
    const prompt = agentUrlPrompt('pdf', 'https://raycast.com')
    expect(prompt).toBe(
      "Using the Microlink MCP server, generate a PDF of https://raycast.com and return the structured result.\n\nIf your agent doesn't have it yet, add the remote MCP server https://mcp.microlink.io and sign in with a free Microlink account. No API key needed. Steps for each client: https://microlink.io/agents"
    )
  })

  test('a free-form task keeps the same wrapper', () => {
    expect(agentPromptFor('search Google for "x"')).toMatch(
      /^Using the Microlink MCP server, search Google for "x"\.\n\n/
    )
  })

  test.each(['markdown', 'metadata', 'screenshot', 'pdf', 'preview', 'embed'])(
    'every product page with a browser window has a task: %s',
    product => {
      expect(AGENT_TASK[product]).toEqual(expect.any(String))
      expect(agentUrlPrompt(product, 'https://x.com')).not.toContain(
        'undefined'
      )
    }
  )
})
