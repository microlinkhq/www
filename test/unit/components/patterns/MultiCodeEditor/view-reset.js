import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import MultiCodeEditorInteractive from '../../../../../src/components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const RESPONSE = {
  body: new TextEncoder().encode('{}'),
  headers: { 'content-type': 'application/json' }
}

const mount = element =>
  mountInFakeDom(element, {
    window: { matchMedia: () => ({ matches: true }) }
  })

const editor = url => (
  <MultiCodeEditorInteractive
    mqlCode={{ url }}
    defaultResponseData={RESPONSE}
  />
)

describe('the view a reader picked', () => {
  let page

  const toolbars = () =>
    page.all(node => node.attributes['aria-label'] === 'Code editor actions')

  const bodyTabs = () =>
    page.all(
      node => node.attributes.role === 'tab' && node.textContent === 'Body'
    )

  beforeEach(() => vi.useFakeTimers())

  afterEach(async () => {
    await page.unmount()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('offers the language toolbar on the code view only', async () => {
    page = await mount(editor('https://example.com'))
    expect(toolbars()).toHaveLength(1)

    await page.click(bodyTabs()[0])
    expect(toolbars()).toHaveLength(0)
  })

  test('returns to the code when the example changes', async () => {
    page = await mount(editor('https://example.com'))
    await page.click(bodyTabs()[0])

    await page.rerender(editor('https://example.org'))
    expect(toolbars()).toHaveLength(1)
  })

  test('returns to the code when the language changes elsewhere', async () => {
    page = await mount(
      <>
        {editor('https://example.com')}
        {editor('https://example.org')}
      </>
    )
    await page.click(bodyTabs()[1])
    expect(toolbars()).toHaveLength(1)

    const [select] = page.all(
      node => node.attributes['aria-label'] === 'Select programming language'
    )
    await page.run(() =>
      page.props(select).onChange({ target: { value: 'cURL' } })
    )
    expect(toolbars()).toHaveLength(2)
  })
})
