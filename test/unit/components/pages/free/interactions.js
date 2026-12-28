import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { ApiRow } from '../../../../../src/components/pages/free/api-row'
import { APIS } from '../../../../../src/components/pages/free/catalog'
import { CatalogSection } from '../../../../../src/components/pages/free/catalog-section'
import { FreePass } from '../../../../../src/components/pages/free/free-pass'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

const silk = vi.hoisted(() => vi.fn(() => null))

vi.mock('components/patterns/Silk', () => ({ Silk: silk }))

vi.mock(
  'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive',
  () => ({ default: () => null })
)

vi.mock('../../../../../src/components/pages/free/use-catalog-query', () => ({
  useCatalogQuery: () => ({
    groupId: 'content',
    openApi: 'markdown',
    selectGroup: () => {},
    toggleApi: () => {}
  })
}))

const markdown = APIS.find(({ id }) => id === 'markdown')

afterEach(() => vi.unstubAllGlobals())

describe('free API interactions', () => {
  test('only the API named in the URL is open', () => {
    const html = renderMarkup(<CatalogSection />)
    expect(html.match(/aria-expanded="true"/g)).toHaveLength(1)
    expect(html).toContain('aria-controls="api-markdown"')
    expect(html).toContain('<div id="api-html" hidden=""></div>')
  })

  test('says the prompt was copied only after copying it', async () => {
    const writeText = vi.fn(async () => {})
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const dom = await mountInFakeDom(
      <ApiRow api={markdown} isOpen onToggle={() => {}} />,
      { window: { location: { search: '' } } }
    )
    const button = dom.byLabel('Copy prompt for the Markdown API')
    const status = dom.all(node => node.attributes.role === 'status')[0]
    expect(button.textContent).toBe('Copy prompt')
    expect(status.textContent).toBe('')

    await dom.click(button)

    expect(writeText).toHaveBeenCalledWith(markdown.prompt)
    expect(button.textContent).toBe('Copied')
    expect(status.textContent).toBe('Copied the Markdown prompt')
  })

  test('the free pass moves only under the pointer', async () => {
    const dom = await mountInFakeDom(<FreePass />)
    const pass = dom.all(node =>
      node.listeners?.some(([name]) => name === 'mouseenter')
    )[0]
    const pointer = type =>
      dom.run(() =>
        pass.listeners
          .filter(([name]) => name === type)
          .forEach(([, listener]) => listener())
      )
    const paused = () => silk.mock.lastCall[0].paused

    expect(paused()).toBe(true)
    await pointer('mouseenter')
    expect(paused()).toBe(false)
    await pointer('mouseleave')
    expect(paused()).toBe(true)
  })
})
