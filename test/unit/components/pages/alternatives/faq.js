import { describe, expect, test } from 'vitest'

import { FAQ_ITEMS } from '../../../../../src/components/pages/alternatives/shared'
import { renderMarkup } from '../../../../utils/render-markup'

describe('alternatives faq', () => {
  test('points the sources answer at the featured page', () => {
    const sources = FAQ_ITEMS.find(
      item => item.question === 'Where do the competitor numbers come from?'
    )

    expect(sources.text).toContain('where Microlink is featured')
    const answer = renderMarkup(sources.answer)
    expect(answer).toContain('href="/featured"')
    expect(answer).toContain('where Microlink is featured')
  })
})
