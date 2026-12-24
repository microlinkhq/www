import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { HistoryEntry } from '../../../../../src/components/patterns/Tools/bulk/HistoryEntry'
import { ScreenshotHistory } from '../../../../../src/components/patterns/Tools/history/ScreenshotHistory'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const URL = 'https://a.example'
const ENTRY = {
  id: 'a',
  createdAt: Date.now(),
  settings: { url: URL },
  screenshot: { url: 'https://cdn.example/a.png' }
}
const CARD = `Load PDF of ${URL}`

const STRIPS = [
  {
    name: 'screenshot history',
    controls: [`Delete PDF of ${URL}`],
    render: props => (
      <ScreenshotHistory entries={[ENTRY]} entityLabel='PDF' {...props} />
    )
  },
  {
    name: 'bulk history',
    controls: [`Delete PDF of ${URL}`, `Select PDF of ${URL}`],
    render: props => (
      <HistoryEntry
        entry={ENTRY}
        itemName='PDF'
        previewName='PDF'
        thumbnail='thumb.png'
        {...props}
      />
    )
  }
]

let page

afterEach(() => page.unmount())

describe.each(STRIPS)('$name card keys', ({ controls, render }) => {
  const press = async (label, key, { disabled } = {}) => {
    const onSelect = vi.fn()
    const preventDefault = vi.fn()
    page = await mountInFakeDom(render({ onSelect, disabled }))
    const card = page.byLabel(CARD)
    const target = page.byLabel(label)
    await page.run(() =>
      page.props(card).onKeyDown?.({
        key,
        target,
        currentTarget: card,
        preventDefault
      })
    )
    return { onSelect, preventDefault }
  }

  test.each(['Enter', ' '])('%j on the card opens the entry', async key => {
    const { onSelect, preventDefault } = await press(CARD, key)
    expect(onSelect).toHaveBeenCalledWith(ENTRY)
    expect(preventDefault).toHaveBeenCalledOnce()
  })

  test.each(
    controls.flatMap(label => [
      [label, 'Enter'],
      [label, ' ']
    ])
  )('%s keeps its own %j key', async (label, key) => {
    const { onSelect, preventDefault } = await press(label, key)
    expect(onSelect).not.toHaveBeenCalled()
    expect(preventDefault).not.toHaveBeenCalled()
  })

  test('another key does nothing', async () => {
    const { onSelect, preventDefault } = await press(CARD, 'a')
    expect(onSelect).not.toHaveBeenCalled()
    expect(preventDefault).not.toHaveBeenCalled()
  })

  test('a disabled card ignores Enter', async () => {
    const { onSelect, preventDefault } = await press(CARD, 'Enter', {
      disabled: true
    })
    expect(onSelect).not.toHaveBeenCalled()
    expect(preventDefault).not.toHaveBeenCalled()
  })
})
