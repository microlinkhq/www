import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  ClientRow,
  ConnectMenu,
  GroupFooter,
  blurClose,
  copiedAnnouncement,
  escapeClose,
  focusesPanel,
  focusesTrigger,
  hideFailedLogo,
  keepFocus,
  listenWhileOpen,
  logoSrc,
  outsideClose,
  popoverControl,
  tapToggleHandlers,
  toggleMenu
} from '../../../../../../src/components/pages/home/hero/connect-menu'
import {
  CODING_AGENT_PROMPTS,
  CONNECT_GROUPS,
  TRIGGER_LOGOS,
  isExternal
} from '../../../../../../src/components/pages/home/hero/connect-options'
import {
  AGENT_SETUP_PROMPT,
  CLAUDE_CODE_USER_INSTALL_COMMAND,
  CODEX_INSTALL_COMMAND,
  MCP_CONFIG_JSON,
  MCP_INSTALL_COMMAND
} from '../../../../../../src/helpers/agent-setup'
import { renderMarkup } from '../../../../../utils/render-markup'

const groupOf = value => CONNECT_GROUPS.find(group => group.value === value)
const clientOf = (value, id) =>
  groupOf(value).clients.find(client => client.id === id)

describe('hero connect menu', () => {
  test('lists AI chats first, then coding agents', () => {
    expect(CONNECT_GROUPS.map(group => group.label)).toEqual([
      'AI Chat',
      'Coding agents'
    ])
    expect(groupOf('coding').clients.map(client => client.label)).toEqual([
      'Claude Code',
      'Codex',
      'Cursor'
    ])
    expect(groupOf('chat').clients.map(client => client.label)).toEqual([
      'Claude',
      'ChatGPT',
      'Grok Bot',
      'Muse'
    ])
  })

  test('coding agents open the desktop app prefilled with their MCP setup prompt', () => {
    const deeplink = (id, param) => {
      const url = new URL(clientOf('coding', id).href)
      return {
        base: url.protocol + '//' + url.host + url.pathname,
        prompt: url.searchParams.get(param)
      }
    }
    expect(deeplink('claude-code', 'q')).toEqual({
      base: 'claude-cli://open',
      prompt: CODING_AGENT_PROMPTS['claude-code']
    })
    expect(deeplink('codex', 'prompt')).toEqual({
      base: 'codex://new',
      prompt: CODING_AGENT_PROMPTS.codex
    })
    expect(deeplink('cursor', 'text')).toEqual({
      base: 'cursor://anysphere.cursor-deeplink/prompt',
      prompt: CODING_AGENT_PROMPTS.cursor
    })
    expect(CODING_AGENT_PROMPTS['claude-code']).toContain(
      CLAUDE_CODE_USER_INSTALL_COMMAND
    )
    expect(CLAUDE_CODE_USER_INSTALL_COMMAND).toContain('--scope user')
    expect(CLAUDE_CODE_USER_INSTALL_COMMAND.replace(' --scope user', '')).toBe(
      MCP_INSTALL_COMMAND
    )
    expect(CODING_AGENT_PROMPTS.codex).toContain(CODEX_INSTALL_COMMAND)
    expect(CODING_AGENT_PROMPTS.cursor).toContain('.cursor/mcp.json')
    expect(CODING_AGENT_PROMPTS.cursor).toContain(MCP_CONFIG_JSON)
    groupOf('coding').clients.forEach(client => {
      expect(client.copy).toBeUndefined()
      expect(isExternal(client.href)).toBe(false)
    })
  })

  test('a coding agent row hands off to the app in place, without a blank tab', () => {
    const html = renderMarkup(
      <ClientRow
        client={clientOf('coding', 'claude-code')}
        copied={null}
        copy={() => {}}
      />
    )
    expect(html).toContain('href="claude-cli://open?q=')
    expect(html).not.toContain('target="_blank"')
    expect(html).not.toContain('<button')
  })

  test('AI chats open a new chat prefilled with the setup prompt', () => {
    const claude = new URL(clientOf('chat', 'claude').href)
    const chatgpt = new URL(clientOf('chat', 'chatgpt').href)
    expect(claude.origin + claude.pathname).toBe('https://claude.ai/new')
    expect(chatgpt.origin + chatgpt.pathname).toBe('https://chatgpt.com/')
    expect(claude.searchParams.get('q')).toBe(AGENT_SETUP_PROMPT)
    expect(chatgpt.searchParams.get('q')).toBe(AGENT_SETUP_PROMPT)
    const muse = new URL(clientOf('chat', 'muse').href)
    expect(muse.origin + muse.pathname).toBe('https://muse.ai/')
    expect(muse.searchParams.get('prompt')).toBe(AGENT_SETUP_PROMPT)
  })

  test('Grok Bot copies the setup prompt, it has no Microlink listing to open', () => {
    const grok = clientOf('chat', 'grok-bot')
    expect(grok.href).toBeUndefined()
    expect(grok.copy).toBe(AGENT_SETUP_PROMPT)
  })

  test('footers copy the agent prompt or link to the MCP docs', () => {
    expect(groupOf('coding').footer.copy).toBe(AGENT_SETUP_PROMPT)
    expect(AGENT_SETUP_PROMPT).toContain(MCP_CONFIG_JSON)
    expect(groupOf('chat').footer.href).toBe('/docs/api/getting-started/mcp')
    expect(isExternal(groupOf('chat').footer.href)).toBe(false)
  })

  test('every row either copies or links, never both', () => {
    CONNECT_GROUPS.flatMap(group => group.clients).forEach(client => {
      expect(Boolean(client.copy) !== Boolean(client.href)).toBe(true)
      expect(client.description).toBeTruthy()
    })
  })

  test('https and http open off-site, a site path does not', () => {
    expect(isExternal('https://claude.ai/new')).toBe(true)
    expect(isExternal('http://example.com/setup')).toBe(true)
    expect(isExternal('/docs/api/getting-started/mcp')).toBe(false)
  })

  test('a chat row opens off-site and a copy row is a button', () => {
    const claude = renderMarkup(
      <ClientRow
        client={clientOf('chat', 'claude')}
        copied={null}
        copy={() => {}}
      />
    )
    expect(claude).toContain('target="_blank"')
    expect(claude).toContain('rel="noopener noreferrer"')
    expect(claude).toContain('href="https://claude.ai/new?q=')

    const grokClient = clientOf('chat', 'grok-bot')
    const grok = renderMarkup(
      <ClientRow client={grokClient} copied={null} copy={() => {}} />
    )
    expect(grok).toContain('<button')
    expect(grok).not.toContain('href=')
    expect(grok).toContain('Copy')
    expect(grok).not.toContain('Copied')

    const copied = renderMarkup(
      <ClientRow client={grokClient} copied={grokClient.id} copy={() => {}} />
    )
    const other = renderMarkup(
      <ClientRow client={grokClient} copied='claude-code' copy={() => {}} />
    )
    expect(copied).toContain('Copied')
    expect(other).not.toContain('Copied')
    expect(grok).toContain('src="/images/agents/grok.svg"')
    expect(claude).toContain('src="https://unavatar.io/')
    expect(logoSrc(undefined, 'claude.ai')).toContain('unavatar.io')
    expect(logoSrc('/images/agents/grok.svg', 'claude.ai')).toBe(
      '/images/agents/grok.svg'
    )
  })

  test('the docs footer stays on this site', () => {
    const docs = renderMarkup(
      <GroupFooter
        footer={groupOf('chat').footer}
        copied={null}
        copy={() => {}}
      />
    )
    expect(docs).toContain('href="/docs/api/getting-started/mcp"')
    expect(docs).not.toContain('target="_blank"')

    const footer = groupOf('coding').footer
    const idle = renderMarkup(
      <GroupFooter footer={footer} copied={null} copy={() => {}} />
    )
    const copied = renderMarkup(
      <GroupFooter footer={footer} copied={footer.id} copy={() => {}} />
    )
    expect(idle).toContain(footer.label)
    expect(idle).not.toContain('Copied')
    expect(copied).toContain('Copied')
  })

  test('a closed menu does not listen, and an outside press closes without restoring focus', () => {
    expect(listenWhileOpen(false)).toBe(false)
    expect(listenWhileOpen(true)).toBe(true)
    expect(outsideClose(true)).toBeNull()
    expect(outsideClose(false)).toEqual({ restore: false })
  })

  test('Escape closes an open menu and restores focus, other keys and a closed menu do not', () => {
    expect(escapeClose('Escape', true)).toEqual({ restore: true })
    expect(escapeClose('Escape', false)).toBeNull()
    expect(escapeClose('Enter', true)).toBeNull()
    expect(focusesTrigger(true)).toBe(true)
    expect(focusesTrigger(false)).toBe(false)
  })

  test('leaving an open menu closes it, staying inside or leaving a closed menu does not', () => {
    const outside = { getAttribute: () => null }
    const inside = { getAttribute: () => null }
    const fallback = {
      getAttribute: name => (name === 'data-copy-fallback' ? '' : null)
    }
    const contains = node => node === inside
    expect(blurClose({ open: true, target: outside, contains })).toEqual({
      restore: false
    })
    expect(blurClose({ open: true, target: inside, contains })).toBeNull()
    expect(blurClose({ open: false, target: outside, contains })).toBeNull()
    expect(blurClose({ open: true, target: null, contains })).toBeNull()
    expect(blurClose({ open: true, target: fallback, contains })).toBeNull()
    expect(
      blurClose({ open: true, target: {}, contains: () => false })
    ).toEqual({
      restore: false
    })
    expect(focusesPanel(true)).toBe(true)
    expect(focusesPanel(false)).toBe(false)
    const menu = fs.readFileSync(
      path.join(
        process.cwd(),
        'src/components/pages/home/hero/connect-menu.js'
      ),
      'utf8'
    )
    expect(menu).toContain('target: event.relatedTarget')
    expect(menu).toContain("getAttribute('data-copy-fallback')")
  })

  test('the trigger points at the popover only while it is open', () => {
    expect(popoverControl(true)).toBe('hero-connect-popover')
    expect(popoverControl(false)).toBeUndefined()
  })

  test('the live region names the copied row and is quiet otherwise', () => {
    expect(copiedAnnouncement('grok-bot')).toBe(
      'Copied the setup prompt for Grok Bot'
    )
    expect(copiedAnnouncement('agents')).toBe(
      'Copied a setup prompt for any AI agent'
    )
    expect(copiedAnnouncement(null)).toBe('')
    expect(copiedAnnouncement('missing')).toBe('')
  })

  test('a logo that fails to load is hidden', () => {
    const img = { dataset: {} }
    hideFailedLogo({ currentTarget: img })
    expect(img.dataset.failed).toBe('true')
    const chrome = fs.readFileSync(
      path.join(
        process.cwd(),
        'src/components/pages/home/hero/connect-menu-chrome.js'
      ),
      'utf8'
    )
    expect(chrome).toContain("&[data-failed='true']")
    expect(chrome).toContain('visibility: hidden')
    expect(chrome).not.toContain('translateX(-50%)')
    const trackAt = chrome.indexOf('& > * > :first-child {')
    const tabsAt = chrome.indexOf('& > * > :first-child > * {')
    const tabsEnd = chrome.indexOf('`', tabsAt)
    expect(trackAt).toBeGreaterThan(-1)
    expect(tabsAt).toBeGreaterThan(trackAt)
    expect(tabsEnd).toBeGreaterThan(tabsAt)
    expect(chrome.slice(trackAt, tabsAt)).toContain("width: '100%'")
    const tabRule = chrome.slice(tabsAt, tabsEnd)
    expect(tabRule).toContain('flex: 1')
    expect(tabRule).toContain("justifyContent: 'center'")
    expect(chrome).not.toContain("[role='tablist']")
    expect(chrome).not.toContain('& > * > *')
    expect(
      chrome.match(/box-shadow: \$\{focusRing\(colors\.link\)\}/g)
    ).toHaveLength(3)
  })

  test('renders a closed disclosure with the trigger logos', () => {
    const html = renderMarkup(<ConnectMenu />)
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('Connect Microlink')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('aria-controls')
    expect(html.match(/<img /g)).toHaveLength(TRIGGER_LOGOS.length)
  })

  test('a press on the trigger keeps focus where it is, so Safari never blurs the open menu before the click', () => {
    let prevented = false
    keepFocus({
      preventDefault: () => {
        prevented = true
      }
    })
    expect(prevented).toBe(true)
  })

  test('clicking the trigger of an open menu closes it and returns focus to the trigger', () => {
    const calls = []
    const handlers = {
      close: action => calls.push(['close', action]),
      setOpen: value => calls.push(['setOpen', value])
    }
    toggleMenu(true, handlers)
    toggleMenu(false, handlers)
    expect(calls).toEqual([
      ['close', { restore: true }],
      ['setOpen', true]
    ])
  })

  const tapSequence = events => {
    let toggles = 0
    const handlers = tapToggleHandlers(
      { tapped: false, pressBox: null },
      () => {
        toggles += 1
      }
    )
    return events.map(([type, event]) => {
      handlers[type](event)
      return toggles
    })
  }

  const TRIGGER_BOX = { left: 0, top: 0, right: 100, bottom: 40 }
  const triggerAt = box => ({ getBoundingClientRect: () => box })
  const press = (pointerType, box = TRIGGER_BOX) => [
    'onPointerDown',
    { pointerType, currentTarget: triggerAt(box) }
  ]
  const release = (
    pointerType,
    clientX = 50,
    clientY = 20,
    box = TRIGGER_BOX,
    button = 0
  ) => [
    'onPointerUp',
    { pointerType, button, clientX, clientY, currentTarget: triggerAt(box) }
  ]
  const touchDown = press('touch')
  const touchUp = release('touch')
  const mouseDown = press('mouse')
  const mouseUp = release('mouse')
  const pointerClick = ['onClick', { detail: 1 }]
  const keyboardClick = ['onClick', { detail: 0 }]

  test('a touch toggles once on pointerup and ignores the click that follows', () => {
    expect(tapSequence([touchDown, touchUp, pointerClick])).toEqual([0, 1, 1])
    expect(tapSequence([press('pen'), release('pen'), pointerClick])).toEqual([
      0, 1, 1
    ])
  })

  test('a mouse toggles on click, not on pointerup', () => {
    expect(tapSequence([mouseDown, mouseUp, pointerClick])).toEqual([0, 0, 1])
  })

  test('a tap whose click iPhone Safari dropped still lets the next tap toggle', () => {
    expect(tapSequence([touchDown, touchUp, touchDown, touchUp])).toEqual([
      0, 1, 1, 2
    ])
  })

  test('a mouse click after a tap whose click was dropped still toggles', () => {
    expect(
      tapSequence([touchDown, touchUp, mouseDown, mouseUp, pointerClick])
    ).toEqual([0, 1, 1, 1, 2])
  })

  test('the keyboard toggles on its first press even after a tap whose click was dropped', () => {
    expect(tapSequence([touchDown, touchUp, keyboardClick])).toEqual([0, 1, 2])
    expect(tapSequence([keyboardClick, keyboardClick])).toEqual([1, 2])
  })

  test('a click with no pointerdown before it, as assistive tech sends, toggles after a completed tap', () => {
    expect(
      tapSequence([touchDown, touchUp, pointerClick, pointerClick])
    ).toEqual([0, 1, 1, 2])
  })

  test('a touch that slides off the trigger before release does not toggle, even when the click still lands on it', () => {
    const offTrigger = [
      [-1, 20],
      [101, 20],
      [50, -1],
      [50, 41]
    ]
    offTrigger.forEach(([x, y]) => {
      expect(
        tapSequence([touchDown, release('touch', x, y), pointerClick])
      ).toEqual([0, 0, 0])
    })
  })

  test('a touch released on the trigger edge still toggles', () => {
    const edges = [
      [0, 0],
      [100, 40]
    ]
    edges.forEach(([x, y]) => {
      expect(tapSequence([touchDown, release('touch', x, y)])).toEqual([0, 1])
    })
  })

  test('a still finger toggles even when the hero entrance moves the trigger out from under it', () => {
    const risenBox = { left: 0, top: -30, right: 100, bottom: 10 }
    expect(
      tapSequence([touchDown, release('touch', 50, 35, risenBox), pointerClick])
    ).toEqual([0, 1, 1])
    expect(
      tapSequence([
        press('touch', risenBox),
        release('touch', 50, 35, TRIGGER_BOX)
      ])
    ).toEqual([0, 0])
  })

  test('a touch release with no press on the trigger does not toggle', () => {
    expect(tapSequence([touchUp, pointerClick])).toEqual([0, 0])
  })

  test('a hovering pen pressing its barrel button or eraser does not toggle', () => {
    const PEN_BARREL_BUTTON = 2
    const PEN_ERASER_BUTTON = 5
    ;[PEN_BARREL_BUTTON, PEN_ERASER_BUTTON].forEach(button => {
      expect(
        tapSequence([press('pen'), release('pen', 50, 20, TRIGGER_BOX, button)])
      ).toEqual([0, 0])
    })
  })
})
