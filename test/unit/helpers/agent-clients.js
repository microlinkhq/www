import { describe, expect, test } from 'vitest'

import { AGENT_CLIENTS, clientById } from '../../../src/helpers/agent-clients'

const MENU_ROW_MAX_CHARACTERS = 25

describe('agent clients', () => {
  test('lists AI chat apps only, no coding agents', () => {
    expect(AGENT_CLIENTS.map(({ label }) => label)).toEqual([
      'Claude',
      'ChatGPT',
      'Gemini',
      'Muse',
      'Grok',
      'Perplexity',
      'Mistral',
      'Manus',
      'Hermes',
      'OpenClaw'
    ])
  })

  test('every client has a logo source, a menu summary, what it covers and a page', () => {
    AGENT_CLIENTS.forEach(client => {
      expect(client.domain, client.id).toMatch(/^[a-z0-9.-]+\.[a-z]+$/)
      expect(client.summary, client.id).toBeTruthy()
      expect(client.covers, client.id).toBeTruthy()
      expect(client.path, client.id).toBe(`/integrations/${client.id}`)
      expect(`${client.summary} ${client.covers}`, client.id).not.toMatch(
        /npx|api key/i
      )
    })
  })

  test('every summary fits a connect menu row without being cut', () => {
    AGENT_CLIENTS.forEach(({ id, summary }) => {
      expect(summary.length, id).toBeLessThanOrEqual(MENU_ROW_MAX_CHARACTERS)
    })
  })

  test('finds a client by id, and nothing for a retired one', () => {
    expect(clientById('perplexity').label).toBe('Perplexity')
    expect(clientById('cursor')).toBeUndefined()
  })
})
