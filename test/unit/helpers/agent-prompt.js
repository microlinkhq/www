import { describe, expect, test } from 'vitest'

import {
  AGENT_TASK,
  agentPromptFor,
  agentUrlPrompt
} from '../../../src/helpers/agent-prompt'

describe('agent prompt', () => {
  test('a URL prompt names the product task, the URL and the setup hub', () => {
    const prompt = agentUrlPrompt('pdf', 'https://raycast.com')
    expect(prompt).toBe(
      "Using the Microlink MCP server, generate a PDF of https://raycast.com and return the structured result.\n\nIf your agent doesn't have it yet, set it up from microlink.io/integrations first."
    )
  })

  test('a brand prompt names the design system and the URL', () => {
    expect(agentUrlPrompt('brand', 'https://stripe.com')).toBe(
      "Using the Microlink MCP server, get the logo, colors, fonts and design system of https://stripe.com and return the structured result.\n\nIf your agent doesn't have it yet, set it up from microlink.io/integrations first."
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
