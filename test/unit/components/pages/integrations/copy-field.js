import React, { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  CopyField,
  CopyFieldView,
  useCopyField
} from '../../../../../src/components/pages/integrations/copy-field'
import { createHeadlessRoot } from '../../../../utils/headless-root'
import { renderMarkup } from '../../../../utils/render-markup'

const COPIED_FEEDBACK_MS = 1500

const shownIcon = html =>
  [...html.matchAll(/data-active="true"><svg[^>]*?lucide-(copy|check)/g)]
    .map(([, name]) => name)
    .join()

describe('integrations copy field', () => {
  test('the whole field is one button that names what it copies', () => {
    const html = renderMarkup(
      <CopyField label='Microlink setup prompt' value='Set up Microlink' />
    )
    expect(html.match(/<button[\s>]/g)).toHaveLength(1)
    expect(html).toContain('type="button"')
    expect(html).toContain('aria-label="Copy Microlink setup prompt"')
    expect(html).toContain('>Set up Microlink</code>')
    expect(shownIcon(html)).toBe('copy')
    expect(html).not.toMatch(/>Copy(ied)?</)
    expect(html).not.toContain('disabled')
  })

  test('the copied announcement lives outside the button, in a polite live region', () => {
    const html = renderMarkup(<CopyField label='x' value='y' />)
    expect(html.indexOf('role="status"')).toBeGreaterThan(
      html.indexOf('</button>')
    )
    expect(html).toContain('aria-live="polite"')
    expect(html).toMatch(/aria-live="polite"[^>]*><\/span>/)
  })

  test('once copied, the icon turns into a check and the live region names what was copied', () => {
    const html = renderMarkup(
      <CopyFieldView label='the prompt' value='y' copied copy={() => {}} />
    )
    expect(shownIcon(html)).toBe('check')
    expect(html).toMatch(/aria-live="polite"[^>]*>Copied the prompt<\/span>/)
  })
})

describe('useCopyField', () => {
  let root
  let view
  let written

  const mount = async props => {
    const Probe = () => {
      view = useCopyField(props)
      return null
    }
    await act(async () => root.render(createElement(Probe)))
  }

  const clipboard = writeText =>
    vi.stubGlobal('navigator', { clipboard: { writeText } })

  beforeEach(() => {
    vi.useFakeTimers()
    written = []
    root = createHeadlessRoot()
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('a copy writes the value, reports it once and flags it until the feedback ends', async () => {
    clipboard(async text => written.push(text))
    const onCopy = vi.fn()
    await mount({ value: 'Set up Microlink', onCopy })
    expect(view[0]).toBe(false)

    await act(async () => view[1]())
    expect(written).toEqual(['Set up Microlink'])
    expect(onCopy).toHaveBeenCalledTimes(1)
    expect(view[0]).toBe(true)

    await act(async () => vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 1))
    expect(view[0]).toBe(true)
    await act(async () => vi.advanceTimersByTime(1))
    expect(view[0]).toBe(false)
  })

  test('a copy without an onCopy handler still flags it', async () => {
    clipboard(async text => written.push(text))
    await mount({ value: 'y' })
    await act(async () => view[1]())
    expect(written).toEqual(['y'])
    expect(view[0]).toBe(true)
  })

  test('a copy the browser refuses neither flags nor reports it', async () => {
    clipboard(async () => {
      throw new Error('denied')
    })
    const onCopy = vi.fn()
    await mount({ value: 'y', onCopy })
    await act(async () => view[1]())
    expect(onCopy).not.toHaveBeenCalled()
    expect(view[0]).toBe(false)
  })
})
