import { describe, expect, test, vi } from 'vitest'

import {
  hitsChipAction,
  onChipClick,
  onChipMouseDown,
  onComposerKeyDown,
  runIsBusy,
  scrollCaretIntoView,
  showFakeCaret
} from '../../../../../../src/components/pages/home/hero/composer'

const chipEvent = closest => ({
  target: { closest: () => closest }
})

describe('hero composer input', () => {
  test('a press on the chip remove control is a chip action, a press on the text is not', () => {
    expect(hitsChipAction(chipEvent({}))).toBe(true)
    expect(hitsChipAction(chipEvent(null))).toBe(false)
  })

  test('mousedown on the chip keeps the editor focused, mousedown on the text does not', () => {
    const onChip = chipEvent({})
    onChip.preventDefault = vi.fn()
    onChipMouseDown(onChip)
    expect(onChip.preventDefault).toHaveBeenCalledOnce()

    const onText = chipEvent(null)
    onText.preventDefault = vi.fn()
    onChipMouseDown(onText)
    expect(onText.preventDefault).not.toHaveBeenCalled()
  })

  test('clicking the chip removes the URL, clicking the text does not', () => {
    const removeUrl = vi.fn()
    onChipClick(chipEvent({}), removeUrl)
    expect(removeUrl).toHaveBeenCalledOnce()
    onChipClick(chipEvent(null), removeUrl)
    expect(removeUrl).toHaveBeenCalledOnce()
  })

  test('Enter runs the prompt, any other key does not', () => {
    const handleRun = vi.fn()
    const blur = vi.fn()
    const enter = {
      key: 'Enter',
      preventDefault: vi.fn(),
      target: { blur }
    }
    onComposerKeyDown(enter, handleRun)
    expect(enter.preventDefault).toHaveBeenCalledOnce()
    expect(blur).toHaveBeenCalledOnce()
    expect(handleRun).toHaveBeenCalledOnce()

    const other = {
      key: 'a',
      preventDefault: vi.fn(),
      target: { blur: vi.fn() }
    }
    onComposerKeyDown(other, handleRun)
    expect(other.preventDefault).not.toHaveBeenCalled()
    expect(other.target.blur).not.toHaveBeenCalled()
    expect(handleRun).toHaveBeenCalledOnce()
  })

  test('the run button is busy only while a request is loading', () => {
    expect(runIsBusy('loading')).toBe(true)
    expect(runIsBusy('success')).toBe(false)
    expect(runIsBusy('error')).toBe(false)
    expect(runIsBusy('rate-limited')).toBe(false)
  })

  test('the fake caret shows only while the field is blurred and has text', () => {
    expect(showFakeCaret({ isFocused: false, text: 'get markdown' })).toBe(true)
    expect(showFakeCaret({ isFocused: true, text: 'get markdown' })).toBe(false)
    expect(showFakeCaret({ isFocused: false, text: '' })).toBe(false)
    expect(showFakeCaret({ isFocused: true, text: '' })).toBe(false)
  })

  test('an unfocused editor scrolls the caret to the end', () => {
    const el = { scrollWidth: 240, scrollLeft: 0 }
    scrollCaretIntoView(el)
    expect(el.scrollLeft).toBe(240)
    expect(() => scrollCaretIntoView(null)).not.toThrow()
  })
})
