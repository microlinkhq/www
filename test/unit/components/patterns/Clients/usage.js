import React from 'react'
import { expect, test } from 'vitest'

import { Clients } from '../../../../../src/components/patterns/Clients'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

test('the usage heading names no calendar month', () => {
  const text = textOf(renderMarkup(<Clients />))
  expect(text).toContain('Monthly usage')
  expect(text).not.toMatch(/last month/i)
})
