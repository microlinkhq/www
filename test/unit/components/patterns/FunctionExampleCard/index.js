import React from 'react'
import { describe, expect, test } from 'vitest'

import { FunctionExampleCard } from '../../../../../src/components/patterns/FunctionExampleCard'
import { renderStyles } from '../../../../utils/render-styles'

const render = props =>
  renderStyles(
    <FunctionExampleCard
      href='/editor'
      title='Title'
      code={"const a = 'b'\n\n// done"}
      {...props}
    />
  )

describe('FunctionExampleCard', () => {
  test('grows with its code unless it clips', () => {
    expect(render({}).css).not.toMatch(/[^-]height:220px/)
    expect(render({ clip: true }).css).toMatch(/[^-]height:220px/)
  })

  test('spans grid columns only when told how many', () => {
    expect(render({}).css).not.toContain('grid-column')
    expect(render({ span: 2 }).css).toContain('grid-column:span 2')
  })

  test('highlights each line and keeps the blank ones', () => {
    const { html } = render({})

    expect(html).toMatch(/<span[^>]*>const<\/span>/)
    expect(html).toMatch(/<span[^>]*>\/\/ done<\/span>/)
    expect(html).toMatch(/> <\/div>/)
  })
})
