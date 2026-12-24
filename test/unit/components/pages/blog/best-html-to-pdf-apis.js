import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import {
  COMPETITOR_PER_THOUSAND,
  COMPETITOR_PRICE_RANGE,
  MICROLINK_PER_THOUSAND,
  MICROLINK_PLAN_NAME,
  PLANS,
  PDFCROWD_CREDITS,
  PDFSHIFT_CREDITS,
  PRICES_CHECKED,
  PRICE_ROWS
} from '../../../../../src/components/pages/blog/best-html-to-pdf-apis'

const POST = fs.readFileSync(
  path.resolve(
    __dirname,
    '../../../../../src/content/blog/best-html-to-pdf-apis.md'
  ),
  'utf8'
)

describe('best HTML to PDF APIs post', () => {
  test('sorts every hosted plan by price per 1,000', () => {
    expect(
      PRICE_ROWS.map(({ key, perThousand }) => [key, perThousand])
    ).toEqual([
      ['microlink', '$1.33'],
      ['pdfshift', '$2.98'],
      ['pdfcrowd', '$4.42'],
      ['convertapi', '$7.80'],
      ['docraptor', '$25.00']
    ])
  })

  test('backs the TL;DR: Microlink is the cheapest per 1,000 on a full plan', () => {
    expect(MICROLINK_PLAN_NAME).toBe('Growth')
    expect(MICROLINK_PER_THOUSAND).toBe('$1.33')
    expect(COMPETITOR_PER_THOUSAND).toEqual({ min: '$2.98', max: '$25.00' })
    expect(COMPETITOR_PRICE_RANGE).toEqual({
      min: '$149',
      max: '$1,000',
      microlink: '$399'
    })
  })

  test('backs the TL;DR: three competitors bill less for 50,000 units', () => {
    const cheaper = Object.values(PLANS).filter(
      ({ price }) => price < PLANS.microlink.price
    )
    expect(cheaper.map(({ name, quota }) => [name, quota])).toEqual([
      ['PDFShift Shift\u00a050k', 50000],
      ['PDFCrowd Enterprise 50', 50000],
      ['ConvertAPI Business', 50000]
    ])
    expect(POST).toContain(
      'PDFShift, PDFCrowd and ConvertAPI all charge less for 50,000 units'
    )
  })

  test('links every plan to its comparison page or the PDF product', () => {
    expect(PRICE_ROWS.map(({ plan }) => plan.href)).toEqual([
      '/pdf',
      '/alternative/pdfshift',
      '/alternative/pdfcrowd',
      '/alternative/convertapi',
      '/alternative/docraptor'
    ])
    expect(POST).toContain('/alternative/gotenberg')
  })

  test('dates the prices from the oldest check', () => {
    expect(PRICES_CHECKED).toBe('December 2026')
  })

  test('says it is not a benchmark and has no em dash', () => {
    expect(POST).toContain('We did not benchmark speed or output quality')
    expect(POST).not.toContain('—')
  })

  test('computes the credit examples from each page billing unit', () => {
    expect(PDFSHIFT_CREDITS).toEqual({ mb: 12, mbPerCredit: 5, credits: 3 })
    expect(PDFCROWD_CREDITS).toEqual({ mb: 1, mbPerCredit: 0.5, credits: 2 })
  })

  test('states each billing unit once in the TL;DR price line', () => {
    const line = POST.split('\n').find(row =>
      row.startsWith('- Microlink costs')
    )
    expect(line).toContain('per 1,000 of their own billing units')
    expect(line).not.toMatch(/per 1,000 per 1,000/)
  })

  test('uses the exact free plan phrase', () => {
    expect(POST).toContain(
      '{FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit card'
    )
  })
})
