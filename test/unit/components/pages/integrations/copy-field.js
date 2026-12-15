import React from 'react'
import { describe, expect, test } from 'vitest'

import CodeCopy from '../../../../../src/components/elements/Codecopy'
import { CopyField } from '../../../../../src/components/pages/integrations/copy-field'

const elementsOf = element =>
  React.isValidElement(element)
    ? [
        element,
        ...React.Children.toArray(element.props.children).flatMap(elementsOf)
      ]
    : []

describe('agents copy field', () => {
  test('only a click on the copy button counts as a copy', () => {
    const onCopy = () => {}
    const tracked = elementsOf(
      CopyField({ label: 'server URL', value: 'https://x.io', onCopy })
    ).filter(element => element.props.onClickCapture)
    expect(tracked).toHaveLength(1)
    expect(tracked[0].props.onClickCapture).toBe(onCopy)
    expect(elementsOf(tracked[0]).map(element => element.type)).toContain(
      CodeCopy
    )
  })

  test('the copy button copies the exact value the field shows', () => {
    const elements = elementsOf(
      CopyField({ label: 'server URL', value: 'https://x.io', onCopy () {} })
    )
    const copy = elements.find(element => element.type === CodeCopy)
    const shown = elements.find(element => element.props.as === 'code')
    expect(copy.props.text).toBe('https://x.io')
    expect(shown.props.children).toBe('https://x.io')
  })
})
