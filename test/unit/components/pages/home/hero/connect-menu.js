import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  ClientRow,
  ConnectMenu,
  FIRST_ITEM_SELECTOR,
  MenuFooter,
  MenuItems,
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
  CONNECT_CLIENTS,
  CONNECT_FOOTERS,
  TRIGGER_LOGOS
} from '../../../../../../src/components/pages/home/hero/connect-options'
import {
  MCP_SERVER_URL,
  SETUP_PROMPT
} from '../../../../../../src/helpers/agent-setup'
import { mountInFakeDom } from '../../../../../utils/fake-dom'
import { renderMarkup } from '../../../../../utils/render-markup'
import { renderStyles } from '../../../../../utils/render-styles'
import { styledTree } from '../../../../../utils/styled-tree'
import { focusRing } from '../../../../../../src/components/elements/field-chrome'
import { colors } from '../../../../../../src/theme'

const clientOf = id => CONNECT_CLIENTS.find(client => client.id === id)
const footerOf = id => CONNECT_FOOTERS.find(footer => footer.id === id)

describe('hero connect menu', () => {
  test('lists the AI chats in one list, with no coding agents', () => {
    expect(CONNECT_CLIENTS.map(client => client.label)).toEqual([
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

  test('every row connects the remote server, never a local npx install or an API key', () => {
    const items = [...CONNECT_CLIENTS, ...CONNECT_FOOTERS]
    items.forEach(item => {
      const target = decodeURIComponent(item.copy ?? item.href)
      expect(target, item.id).not.toMatch(/npx|@microlink\/mcp|api key/i)
    })
    expect(MCP_SERVER_URL).toBe('https://mcp.microlink.io')
  })

  test('every row opens its client page on this site, in place', () => {
    CONNECT_CLIENTS.forEach(client => {
      expect(client.href, client.id).toBe(`/integrations/${client.id}`)
      expect(client.description, client.id).toBeTruthy()
      const html = renderMarkup(<ClientRow client={client} />)
      expect(html, client.id).toContain(`href="/integrations/${client.id}"`)
      expect(html, client.id).not.toContain('target="_blank"')
      expect(html, client.id).not.toContain('<button')
      expect(html, client.id).toMatch(/>Set up<svg/)
      expect(html, client.id).toContain(
        `aria-label="Set up Microlink in ${client.label}"`
      )
    })
  })

  test('no row copies or installs from the menu, so every client gets its steps first', () => {
    CONNECT_CLIENTS.forEach(client => {
      expect(client.copy, client.id).toBeUndefined()
      expect(client.desktopOnly, client.id).toBeUndefined()
    })
  })

  test('footers link to the integrations hub or copy the minimal setup prompt', () => {
    expect(CONNECT_FOOTERS.map(footer => footer.id)).toEqual([
      'all-clients',
      'setup-prompt'
    ])
    expect(footerOf('all-clients').href).toBe('/integrations')
    expect(footerOf('setup-prompt').copy).toBe(
      'Set up Microlink from microlink.io/integrations'
    )
    expect(footerOf('setup-prompt').copy).toBe(SETUP_PROMPT)
  })

  test('rows draw the local logo or the unavatar one', () => {
    const grok = renderMarkup(<ClientRow client={clientOf('grok')} />)
    const claude = renderMarkup(<ClientRow client={clientOf('claude')} />)
    expect(grok).toContain('src="/images/agents/grok.svg"')
    expect(claude).toContain('src="https://unavatar.io/')
    expect(logoSrc(undefined, 'claude.ai')).toContain('unavatar.io')
    expect(logoSrc('/images/agents/grok.svg', 'claude.ai')).toBe(
      '/images/agents/grok.svg'
    )
  })

  test('the integrations footer stays on this site', () => {
    const docs = renderMarkup(
      <MenuFooter
        footer={footerOf('all-clients')}
        copied={null}
        copy={() => {}}
      />
    )
    expect(docs).toContain('href="/integrations"')
    expect(docs).not.toContain('target="_blank"')

    const footer = footerOf('setup-prompt')
    const idle = renderMarkup(
      <MenuFooter footer={footer} copied={null} copy={() => {}} />
    )
    const copied = renderMarkup(
      <MenuFooter footer={footer} copied={footer.id} copy={() => {}} />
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
  })

  test('opening the menu focuses the first client row, not a footer', () => {
    const markup = renderMarkup(<MenuItems copied={null} copy={() => {}} />)
    const firstAt = FIRST_ITEM_SELECTOR.split(', ')
      .map(tag => markup.search(new RegExp(`<${tag}[\\s>]`)))
      .filter(index => index > -1)
      .reduce((first, index) => Math.min(first, index))
    expect(markup.slice(firstAt)).toMatch(
      /^<a [^>]*href="\/integrations\/claude"/
    )
  })

  test('the trigger points at the popover only while it is open', () => {
    expect(popoverControl(true)).toBe('hero-connect-popover')
    expect(popoverControl(false)).toBeUndefined()
  })

  test('the live region names the copied footer and is quiet otherwise', () => {
    expect(copiedAnnouncement('setup-prompt')).toBe(
      'Copied the Microlink setup prompt'
    )
    expect(copiedAnnouncement(null)).toBe('')
    expect(copiedAnnouncement('missing')).toBe('')
    expect(copiedAnnouncement('grok')).toBe('')
    expect(copiedAnnouncement('all-clients')).toBe('')
  })

  test('a logo that fails to load is hidden', () => {
    const img = { dataset: {} }
    hideFailedLogo({ currentTarget: img })
    expect(img.dataset.failed).toBe('true')
    const { css } = renderStyles(<ConnectMenu />)
    expect(css).toMatch(/\[data-failed='true'\]\{visibility:hidden;\}/)
  })

  test('the trigger, the rows and the footers show a focus ring', () => {
    const menu = styledTree(
      <>
        <ConnectMenu />
        <MenuItems copied={null} copy={() => {}} />
      </>
    )
    const controls = menu.all(
      node =>
        node.nodeName === 'BUTTON' ||
        (node.nodeName === 'A' && node.attributes.href)
    )
    expect(controls).toHaveLength(
      1 + CONNECT_CLIENTS.length + CONNECT_FOOTERS.length
    )
    const ring = `box-shadow:${focusRing(colors.link)}`
    controls.forEach(node => {
      expect(menu.styleOf(node, ':focus-visible')).toContain(ring)
    })
  })

  test('renders a closed disclosure with the trigger logos', () => {
    const html = renderMarkup(<ConnectMenu />)
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('aria-label="Connect Microlink"')
    expect(html).toContain('Connect')
    expect(html).toContain('Microlink')
    expect(html).not.toContain('role="dialog"')
    expect(html).not.toContain('aria-controls')
    expect(html.match(/<img /g)).toHaveLength(TRIGGER_LOGOS.length)
  })

  test('compact hides the trigger logos and "Microlink" on narrow phones while keeping its accessible name', () => {
    const regular = styledTree(<ConnectMenu />)
    const compact = styledTree(<ConnectMenu compact />)
    const triggerOf = tree => tree.byLabel('Connect Microlink')
    const detailOf = tree =>
      tree.find(
        node => node.nodeName === 'SPAN' && node.textContent === ' Microlink'
      )
    const logosOf = tree =>
      tree.find(
        node =>
          node.nodeName === 'SPAN' && node.attributes['aria-hidden'] === 'true'
      )

    expect(compact.styleOf(triggerOf(compact))).toContain('padding-left:12px')
    expect(compact.styleOf(detailOf(compact))).toContain('display:none')
    expect(compact.mediaStyleOf(detailOf(compact), 'min-width')).toContain(
      'display:inline'
    )
    expect(compact.styleOf(logosOf(compact))).toContain('display:none')
    expect(compact.mediaStyleOf(logosOf(compact), 'min-width')).toContain(
      'display:inline-flex'
    )
    expect(regular.styleOf(detailOf(regular))).not.toContain('display:none')
    expect(regular.styleOf(logosOf(regular))).not.toContain('display:none')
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

describe('the open menu', () => {
  let page

  const trigger = () =>
    page.all(node => node.attributes['aria-haspopup'] === 'dialog')[0]
  const popover = () => page.all(node => node.attributes.role === 'dialog')[0]
  const root = () => trigger().parentNode
  const outside = { getAttribute: () => null }
  const pointerDown = target => page.fireOnDocument('pointerdown', { target })
  const pointerListeners = () =>
    page.document.listeners.filter(([type]) => type === 'pointerdown')
  const leaveTo = relatedTarget =>
    act(async () => page.props(root()).onBlur({ relatedTarget }))
  const firstRow = () => page.byLabel('Set up Microlink in Claude')

  beforeEach(async () => {
    page = await mountInFakeDom(<ConnectMenu />)
    await page.click(trigger())
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })

  test('is one list with no tabs, and focuses its first client', () => {
    expect(popover()).toBeDefined()
    expect(page.all(node => node.attributes.role === 'tab')).toEqual([])
    expect(page.document.activeElement).toBe(firstRow())
  })

  test('a press outside closes it and leaves the focus alone', async () => {
    await pointerDown(outside)
    expect(popover()).toBeUndefined()
    expect(page.document.activeElement).not.toBe(trigger())
  })

  test('a press inside keeps it open', async () => {
    await pointerDown(firstRow())
    expect(popover()).toBeDefined()
  })

  test('stops listening for presses once it closes', async () => {
    const whileOpen = pointerListeners().length
    await page.click(trigger())
    expect(popover()).toBeUndefined()
    expect(pointerListeners()).toHaveLength(whileOpen - 1)
  })

  test('Escape closes it and returns the focus to the trigger', async () => {
    await page.press(root(), 'Escape')
    expect(popover()).toBeUndefined()
    expect(page.document.activeElement).toBe(trigger())
  })

  test('moving the focus out closes it, moving it within does not', async () => {
    await leaveTo(trigger())
    expect(popover()).toBeDefined()
    await leaveTo({
      getAttribute: name => (name === 'data-copy-fallback' ? '' : null)
    })
    expect(popover()).toBeDefined()
    await leaveTo(outside)
    expect(popover()).toBeUndefined()
  })

  test.each([
    ['the trigger', () => trigger()],
    ['the menu', () => popover()]
  ])(
    'a press on %s keeps the focus, so an iPhone tap reaches the link before the menu closes',
    (_, node) => {
      const preventDefault = vi.fn()
      page.props(node()).onMouseDown({ preventDefault })
      expect(preventDefault).toHaveBeenCalled()
    }
  )
})
