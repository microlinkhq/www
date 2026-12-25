import { describe, expect, test } from 'vitest'

import {
  runIsBusy,
  scrollCaretIntoView
} from '../../../../../../src/components/pages/home/hero/composer'

describe('hero composer input', () => {
  test('the run button is busy only while a request is loading', () => {
    expect(runIsBusy('loading')).toBe(true)
    expect(runIsBusy('success')).toBe(false)
    expect(runIsBusy('error')).toBe(false)
    expect(runIsBusy('rate-limited')).toBe(false)
  })

  test('an unfocused editor scrolls the caret to the end', () => {
    const el = { scrollWidth: 240, scrollLeft: 0 }
    scrollCaretIntoView(el)
    expect(el.scrollLeft).toBe(240)
    expect(() => scrollCaretIntoView(null)).not.toThrow()
  })
})
