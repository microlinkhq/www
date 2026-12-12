import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  AGENT_METHODS,
  AgentConnect,
  copyLive,
  copyMatches,
  copyName,
  firstLine,
  trackCopy
} from '../../../../../../src/components/pages/home/hero/agent-connect'
import {
  MCP_INSTALL_COMMAND,
  SKILL_INSTALL_COMMAND
} from '../../../../../../src/helpers/agent-setup'
import { INSTALL_COMMAND } from '../../../../../../src/helpers/install-command'
import { SEARCH_EXAMPLE } from '../../../../../../src/components/pages/home/catalog'
import { renderMarkup } from '../../../../../utils/render-markup'

const D = {
  vertical: 'screenshot',
  label: 'Screenshot',
  fullUrl: 'https://example.com'
}

const commandOf = value =>
  AGENT_METHODS.find(option => option.value === value).command(D)

describe('hero agent connect', () => {
  test('offers prompt, MCP, CLI and skill, in that order', () => {
    expect(AGENT_METHODS.map(option => option.value)).toEqual([
      'prompt',
      'mcp',
      'cli',
      'skill'
    ])
  })

  test('the prompt follows the product and URL in the composer', () => {
    const prompt = commandOf('prompt')
    expect(prompt).toContain('capture a screenshot of https://example.com')
    expect(prompt).toContain('Microlink MCP server')
  })

  test('a search prompt uses the bundled Google query, not the page URL', () => {
    const prompt = AGENT_METHODS.find(
      option => option.value === 'prompt'
    ).command({
      vertical: 'search',
      fullUrl: 'https://example.com'
    })
    expect(prompt).toContain(`search Google for "${SEARCH_EXAMPLE.query}"`)
    expect(prompt).not.toContain('https://example.com')
  })

  test('setup commands come from the shared helpers', () => {
    expect(commandOf('mcp')).toBe(MCP_INSTALL_COMMAND)
    expect(commandOf('cli')).toBe(INSTALL_COMMAND)
    expect(commandOf('skill')).toBe(SKILL_INSTALL_COMMAND)
    expect(SKILL_INSTALL_COMMAND).toContain('--skill microlink-api')
  })

  test('renders an anchored section with a labelled tablist and panel', () => {
    const html = renderMarkup(<AgentConnect D={D} />)
    expect(html).toContain('id="connect-agent"')
    expect(html).toContain('role="tablist"')
    expect(html).toContain('aria-label="Ways to connect your agent"')
    expect(html).toContain('id="hero-agent-panel-prompt"')
    expect(html).toContain('aria-selected="true"')
    expect(html).toContain('aria-label="Copy Prompt for the Screenshot API"')
  })

  test('the copied color wins over hover', () => {
    const source = fs.readFileSync(
      path.join(
        process.cwd(),
        'src/components/pages/home/hero/agent-connect.js'
      ),
      'utf8'
    )
    const hover = source.indexOf('&:hover')
    const copied = source.indexOf("&[data-copied='true']")
    expect(source).toContain('&:hover')
    expect(source).toContain("&[data-copied='true']:hover")
    expect(copied).toBeGreaterThan(hover)
  })

  test('shows only the first line of the prompt, the copy carries all of it', () => {
    const html = renderMarkup(<AgentConnect D={D} />)
    expect(commandOf('prompt')).toContain('\n')
    expect(html).not.toContain('integrations/mcp</code>')
    expect(firstLine('one\ntwo')).toBe('one')
    expect(firstLine('only')).toBe('only')
  })

  test('a shell command shows the prompt glyph and the prompt tab does not', () => {
    const prompt = renderMarkup(<AgentConnect D={D} />)
    const mcp = renderMarkup(<AgentConnect D={D} initialMethod='mcp' />)
    const shellPrompt = /aria-hidden="true"[^>]*>\$</
    expect(prompt).not.toMatch(shellPrompt)
    expect(mcp).toMatch(shellPrompt)
    expect(mcp).toContain(MCP_INSTALL_COMMAND)
    expect(mcp).toContain(copyName('mcp', 'MCP', D.label))
    expect(prompt).toContain(copyName('prompt', 'Prompt', D.label))
  })

  test('the copy button matches only the method that was copied', () => {
    expect(copyMatches('prompt', 'prompt')).toBe(true)
    expect(copyMatches('mcp', 'prompt')).toBe(false)
    expect(copyMatches(null, 'prompt')).toBe(false)
    expect(copyLive(true, 'Prompt')).toBe('Prompt copied')
    expect(copyLive(false, 'Prompt')).toBe('')
  })

  test('copying the prompt is its own event, other methods share one', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    trackCopy('prompt', D)
    expect(log).toHaveBeenCalledWith('[gtag] hero copy prompt', {
      product: 'screenshot'
    })
    log.mockClear()
    trackCopy('mcp', D)
    expect(log).toHaveBeenCalledWith('[gtag] hero copy agent setup', {
      method: 'mcp',
      product: 'screenshot'
    })
    log.mockRestore()
  })
})
