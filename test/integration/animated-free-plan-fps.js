import { expect, test } from 'vitest'

import { read } from '../utils/read-source'

const FREE_PLAN_FPS = 15
const FREE_PLAN_CLAIM =
  /`?(\d+)`? on the free plan|on the free plan, a video records at (\d+) frames/gi

const PAGES = [
  'src/content/docs/api/parameters/screenshot/animated.md',
  'src/content/docs/sdk/methods/screenshot.md',
  'src/components/pages/use-cases/website-screenshot/animated-screenshots.js'
]

test.each(PAGES)('%s states the free plan fps wherever it names it', page => {
  const stated = [...read(page).matchAll(FREE_PLAN_CLAIM)].map(
    ([, before, after]) => Number(before ?? after)
  )
  expect(stated.length).toBeGreaterThan(0)
  expect(new Set(stated)).toEqual(new Set([FREE_PLAN_FPS]))
})
