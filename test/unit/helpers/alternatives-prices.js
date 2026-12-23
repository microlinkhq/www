import { expect, test } from 'vitest'

import { COMPETITOR_PRICE_LABEL as SCREENSHOTLAYER_PRICE } from '../../../src/components/pages/screenshotlayer/shared'
import { COMPETITOR_PRICE as URL2PNG_PRICE } from '../../../src/components/pages/url2png/shared'
import { ALTERNATIVE_GROUPS } from '../../../src/helpers/alternatives'

const summaryOf = slug =>
  ALTERNATIVE_GROUPS.flatMap(group =>
    Object.values(group).filter(Array.isArray).flat()
  ).find(item => item.slug === slug).summary

test('the Screenshotlayer summary repeats the price of its page', () => {
  expect(summaryOf('screenshotlayer')).toContain(
    `for ${SCREENSHOTLAYER_PRICE}.`
  )
})

test('the URL2PNG summary repeats the price of its page', () => {
  expect(summaryOf('url2png')).toContain(`for $${URL2PNG_PRICE}.`)
})
