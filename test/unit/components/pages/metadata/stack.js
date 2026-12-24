import React from 'react'
import { expect, test } from 'vitest'

import { Stack } from '../../../../../src/components/pages/metadata/stack'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const PAGE_URL = 'https://example.com/a?b=1&c=2'

test('shows the page URL encoded inside every API URL', () => {
  const text = textOf(renderMarkup(<Stack currentUrl={PAGE_URL} />))

  expect(text.split(encodeURIComponent(PAGE_URL))).toHaveLength(5)
  expect(text).not.toContain('a?b=1')
})
