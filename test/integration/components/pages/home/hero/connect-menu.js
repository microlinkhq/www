import { describe, expect, test } from 'vitest'
import { sourceHarness } from '../../../../../utils/eval-source.mjs'

const { source, slice } = sourceHarness(
  'src/components/pages/home/hero/connect-menu.js'
)

const trigger = slice('<Trigger', '</Trigger>')
const chrome = sourceHarness(
  'src/components/pages/home/hero/connect-menu-chrome.js'
).source

describe('hero connect menu wiring', () => {
  test('the trigger keeps focus on mousedown and toggles through the tap handlers', () => {
    expect(trigger).toContain('onMouseDown={keepFocus}')
    expect(trigger).toContain('{...tapToggle}')
  })

  test('outside taps dismiss on pointerdown, which iPhone Safari does not drop', () => {
    expect(source).toContain("document.addEventListener('pointerdown'")
    expect(source).toContain("document.removeEventListener('pointerdown'")
    expect(source).not.toContain("'mousedown'")
  })

  test('dismiss listens only while the menu is open and closes only an outside press', () => {
    expect(source).toContain('if (!listenWhileOpen(open)) return undefined')
    expect(source).toContain(
      'outsideClose(rootRef.current?.contains(event.target))'
    )
  })

  test('blur closes through the root contains check, and both close paths honor the action', () => {
    expect(source).toContain(
      'contains: node => Boolean(rootRef.current?.contains(node))'
    )
    expect(source.match(/if \(action\) close\(action\)/g)).toHaveLength(2)
  })

  test('the menu is one list with no tabs, and their chrome is gone', () => {
    expect(source).not.toMatch(/SegmentedTabs|role='tabpanel'/)
    expect(chrome).not.toContain('TabsSlot')
  })

  test('opening the menu focuses the first item the selector names', () => {
    expect(source).toContain(
      'popoverRef.current?.querySelector(FIRST_ITEM_SELECTOR)?.focus()'
    )
    expect(source).not.toContain('aria-selected')
  })
})
