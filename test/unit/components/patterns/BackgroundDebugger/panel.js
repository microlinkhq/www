import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import Panel from '../../../../../src/components/patterns/BackgroundDebugger/panel'
import { mountInFakeDom } from '../../../../utils/fake-dom'

vi.mock('leva', () => ({
  Leva: ({ titleBar }) => titleBar.title,
  button: callback => callback,
  useControls: schemaOrFolder =>
    typeof schemaOrFolder === 'string'
      ? [{}]
      : { id: 'silk', panelColor: '#fff' }
}))

vi.mock(
  '../../../../../src/components/patterns/BackgroundDebugger/controls',
  async importOriginal => ({
    ...(await importOriginal()),
    usableBackgrounds: () => [
      {
        id: 'silk',
        label: 'Silk',
        props: [],
        component: async () => ({ default: () => 'silk' })
      }
    ]
  })
)

describe('BackgroundDebugger panel', () => {
  test('the controls render on the page, outside the element under test', async () => {
    const dom = await mountInFakeDom(<section />, {
      window: {
        location: new URL('http://localhost/free'),
        history: { replaceState: () => {} }
      }
    })
    dom.document.body = dom.document.createElement('body')
    await dom.rerender(
      <section>
        <Panel />
      </section>
    )
    await vi.waitFor(() => expect(dom.text()).toBe('silk'))
    expect(dom.document.body.textContent).toBe('Background debugger')
    await dom.unmount()
  })
})
