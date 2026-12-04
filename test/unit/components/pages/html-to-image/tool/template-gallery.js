import { afterEach, describe, expect, test, vi } from 'vitest'

import {
  followTemplateLink,
  isPlainClick,
  scrollBehavior
} from '../../../../../../src/components/pages/html-to-image/tool/template-gallery'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

const click = (extra = {}) => ({
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  preventDefault: vi.fn(),
  ...extra
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('isPlainClick', () => {
  test('a primary click with no modifiers is plain', () => {
    expect(isPlainClick(click())).toBe(true)
  })

  test.each([
    ['meta', { metaKey: true }],
    ['ctrl', { ctrlKey: true }],
    ['shift', { shiftKey: true }],
    ['alt', { altKey: true }],
    ['middle', { button: 1 }],
    ['right', { button: 2 }]
  ])('a %s click is left to the browser', (_name, extra) => {
    expect(isPlainClick(click(extra))).toBe(false)
  })
})

describe('scrollBehavior', () => {
  test('scrolls instantly when the user prefers reduced motion', () => {
    vi.stubGlobal('matchMedia', query => ({
      matches: query === REDUCED_MOTION
    }))
    expect(scrollBehavior()).toBe('auto')
  })

  test('scrolls smoothly when motion is allowed or unknown', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    expect(scrollBehavior()).toBe('smooth')
    vi.stubGlobal('matchMedia', undefined)
    expect(scrollBehavior()).toBe('smooth')
  })
})

describe('followTemplateLink', () => {
  test('a plain click on an untouched template picks it and scrolls', () => {
    const onPick = vi.fn()
    const scrollIntoView = vi.fn()
    vi.stubGlobal('confirm', () => {
      throw new Error('should not ask')
    })
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const focus = vi.fn()
    vi.stubGlobal('document', {
      getElementById: id => (id === 'tool' ? { scrollIntoView, focus } : null)
    })
    const event = click()
    followTemplateLink(event, 'quote', onPick)
    expect(event.preventDefault).toHaveBeenCalledOnce()
    expect(onPick).toHaveBeenCalledOnce()
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto' })
  })

  test('a modified click keeps the browser action and does not ask', () => {
    const onPick = vi.fn()
    const confirm = vi.fn()
    vi.stubGlobal('confirm', confirm)
    const event = click({ metaKey: true })
    followTemplateLink(event, null, onPick)
    expect(event.preventDefault).not.toHaveBeenCalled()
    expect(onPick).not.toHaveBeenCalled()
    expect(confirm).not.toHaveBeenCalled()
  })

  test('cancelling the replace prompt stays on the page without picking', () => {
    const onPick = vi.fn()
    vi.stubGlobal('confirm', () => false)
    const event = click()
    followTemplateLink(event, null, onPick)
    expect(event.preventDefault).toHaveBeenCalledOnce()
    expect(onPick).not.toHaveBeenCalled()
  })

  test('accepting the replace prompt picks the template', () => {
    const onPick = vi.fn()
    vi.stubGlobal('confirm', () => true)
    vi.stubGlobal('document', undefined)
    followTemplateLink(click(), null, onPick)
    expect(onPick).toHaveBeenCalledOnce()
  })
})
