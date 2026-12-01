import { describe, expect, test } from 'vitest'

import { headingsOf, skippedHeadings } from '../../utils/headings'

const toHeadings = levels => levels.map(level => ({ level }))

test('headingsOf reads the level and text of every heading in order', () => {
  const markup =
    '<header><p>intro</p></header><h1 class="a">Page <b>title</b></h1>' +
    '<section><h3><style>.b{}</style> Step\n</h3></section><h2>End</h2>' +
    '<h4>Four</h4><h5>Five</h5><h6>Six</h6>'
  expect(headingsOf(markup)).toEqual([
    { level: 1, text: 'Page title' },
    { level: 3, text: 'Step' },
    { level: 2, text: 'End' },
    { level: 4, text: 'Four' },
    { level: 5, text: 'Five' },
    { level: 6, text: 'Six' }
  ])
})

describe('skippedHeadings', () => {
  test.each([
    ['starts below h1', [2, 3], [2]],
    ['goes from h1 to h3', [1, 3, 3], [3]],
    ['skips a level after a shallower section', [1, 2, 3, 2, 4], [4]]
  ])('finds the heading that %s', (_, levels, skipped) => {
    expect(skippedHeadings(toHeadings(levels))).toEqual(toHeadings(skipped))
  })

  test('allows one level deeper, the same level, and any level back up', () => {
    const levels = [1, 2, 2, 3, 4, 2, 3, 1]
    expect(skippedHeadings(toHeadings(levels))).toEqual([])
  })
})
