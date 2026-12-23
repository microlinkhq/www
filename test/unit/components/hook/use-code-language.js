import React from 'react'
import { expect, test, vi } from 'vitest'

import MultiCodeEditor from '../../../../src/components/patterns/MultiCodeEditor/MultiCodeEditor'
import MultiCodeEditorInteractive from '../../../../src/components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import { mountInFakeDom } from '../../../utils/fake-dom'

vi.mock('helpers/template', () => ({ template: code => code }))

const LANGUAGES = {
  'Node.js': "require('microlink')",
  Python: 'import microlink',
  Ruby: "require 'microlink'"
}

test('picking a language in one editor changes every editor on the page', async () => {
  const page = await mountInFakeDom(
    <>
      <MultiCodeEditor languages={LANGUAGES} />
      <MultiCodeEditor languages={LANGUAGES} />
      <MultiCodeEditorInteractive mqlCode={{ url: 'https://example.com' }} />
    </>,
    { window: { matchMedia: () => ({ matches: false }) } }
  )
  const radios = label =>
    page.all(
      node => node.attributes.role === 'radio' && node.textContent === label
    )
  const checked = label =>
    radios(label).map(node => node.attributes['aria-checked'])
  const select = () => page.all(node => node.nodeName === 'SELECT')[0]

  expect(checked('Python')).toEqual(['true', 'true'])
  await page.click(radios('Ruby')[0])
  expect(checked('Ruby')).toEqual(['true', 'true'])
  expect(checked('Python')).toEqual(['false', 'false'])
  expect(page.props(select()).value).toBe('Ruby')

  await page.unmount()
  vi.unstubAllGlobals()
})
