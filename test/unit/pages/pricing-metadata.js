import { describe, expect, test, vi } from 'vitest'

import { Head } from '../../../src/pages/pricing'
import { siteMetadata } from '../../../gatsby-config'
import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../src/helpers/free-tier'
import { fullTitle } from '../../../src/helpers/full-title'
import { DEFAULT_PLAN } from '../../../src/helpers/pro-plans'
import { MAX_LENGTH, MIN_LENGTH } from '../../utils/meta-description'

vi.mock('helpers/template', () => ({ template: code => code }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))

const SEARCH_RESULT_TITLE_LENGTH = 60

const price = `$${DEFAULT_PLAN.monthlyPrice.USD}`
const head = Head().props
const { title, description, structured } = head
const product = structured.find(schema => schema['@type'] === 'Product')

describe('pricing metadata', () => {
  test('states the free start and the entry price in the title', () => {
    expect(title).toBe(`API Pricing: Free, Then From ${price} a Month`)
  })

  test('adds the site name once and stays within a search result', () => {
    const rendered = fullTitle({ ...head, name: siteMetadata.name })
    expect(rendered.split(siteMetadata.name)).toHaveLength(2)
    expect(rendered.length).toBeLessThanOrEqual(SEARCH_RESULT_TITLE_LENGTH)
  })

  test('states the free quota and the entry price in the description', () => {
    expect(description).toContain(
      `Free key with ${FREE_PLAN_REQUESTS_PER_DAY} requests a day, paid plans from ${price} a month.`
    )
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  })

  test('describes the product with the same sentence', () => {
    expect(product.description).toBe(description)
  })
})
