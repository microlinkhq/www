import React from 'react'
import { expect, test, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

import {
  CopyButton,
  CopyProvider
} from '../../../../../src/components/pages/design-md/copy'

const clickOf = props => {
  let button
  const Probe = () => {
    button = CopyButton(props)
    return null
  }
  return copy => {
    renderToStaticMarkup(
      <CopyProvider value={copy}>
        <Probe />
      </CopyProvider>
    )
    button.props.onClick()
  }
}

test('a copy hands its label along, so the toast never shows a long value', () => {
  const copy = vi.fn()
  clickOf({ value: 'data:image/svg+xml;base64,AAAA', label: 'Icon URL' })(copy)
  expect(copy).toHaveBeenCalledWith(
    'data:image/svg+xml;base64,AAAA',
    'Icon URL'
  )
})

test('a copy without a label names its value', () => {
  const copy = vi.fn()
  clickOf({ value: '#635BFF' })(copy)
  expect(copy).toHaveBeenCalledWith('#635BFF', '#635BFF')
})
