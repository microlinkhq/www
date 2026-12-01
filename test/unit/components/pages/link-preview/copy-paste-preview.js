import React from 'react'
import { expect, test, vi } from 'vitest'

import { CopyPastePreview } from '../../../../../src/components/pages/link-preview/copy-paste-preview'
import { mqlCode } from '../../../../../src/helpers/mql-code'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('helpers/template', () => ({ template: code => code }))
vi.mock('components/patterns/Caption/Caption', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})

const LANGUAGES = Object.keys(mqlCode('https://github.com'))

const render = data =>
  renderMarkup(<CopyPastePreview data={data} />).replace(/<!--.*?-->/g, '')

test.each([
  ['the default URL before the demo has any data', null, 'https://github.com'],
  ['the URL of the demo', { url: 'https://example.com' }, 'https://example.com']
])('has a code example in every language for %s', (_, data, url) => {
  const markup = render(data)
  for (const language of LANGUAGES) {
    expect(markup).toContain(`${language} Microlink API example`)
  }
  expect(markup).toContain(url)
})
