import { describe, expect, test } from 'vitest'

import { ALTERNATIVES } from '../../../../../src/helpers/alternatives'
import { renderMarkup } from '../../../../utils/render-markup'

const modules = import.meta.glob(
  '../../../../../src/components/pages/*/shared.js'
)

const NUMBERS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 }
const COUNTED_ROWS = /last (two|three|four|five|six|seven)\b/

const captions = await Promise.all(
  ALTERNATIVES.map(async ({ slug }) => {
    const { COMPARISON } = await modules[
      `../../../../../src/components/pages/${slug}/shared.js`
    ]()
    const caption = renderMarkup(<>{COMPARISON?.caption}</>)
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;|\u00a0/g, ' ')
      .replace(/\s+/g, ' ')
    const counted = caption.match(COUNTED_ROWS)
    return counted && [slug, NUMBERS[counted[1]], COMPARISON]
  })
)

describe('comparison captions that count their closing rows', () => {
  test.each(captions.filter(Boolean))(
    '%s closes on %i rows Microlink does not fully have',
    (_, count, { rows }) => {
      const [before, ...closing] = rows.slice(-count - 1)
      expect(closing.filter(({ microlink }) => microlink === true)).toEqual([])
      expect(before.microlink).not.toBe(false)
    }
  )
})
