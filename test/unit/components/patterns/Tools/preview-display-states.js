import React from 'react'
import { expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import { PreviewResultState } from '../../../../../src/components/patterns/Tools/preview-display-states'

vi.mock('components/patterns/Tools/ResultActions', () => ({
  ResultActions: ({ getFileName }) => <span>{getFileName()}</span>
}))

test.each([
  ['capture.jpg?token=abc#preview', 'jpg'],
  ['capture.JPEG', 'jpg'],
  ['capture.png?name=wrong.jpg', 'png'],
  ['capture.jpg#preview', 'jpg'],
  ['capture.jpg.png', 'png'],
  ['capture-jpg', 'png'],
  ['capture', 'png']
])('names the download for %s with a .%s extension', (path, extension) => {
  const html = renderMarkup(
    <PreviewResultState
      imageUrl={`https://cdn.example.com/${path}`}
      url='https://example.com'
      containerHeight={500}
      maxWidth={800}
    />
  )

  expect(html).toMatch(new RegExp(`>screenshot-\\d+\\.${extension}<`))
})
