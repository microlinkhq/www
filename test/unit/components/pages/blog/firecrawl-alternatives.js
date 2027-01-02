import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  BillingTable,
  PDF_JOB,
  PROVIDERS
} from '../../../../../src/components/pages/blog/firecrawl-alternatives'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const POST = fs.readFileSync(
  path.resolve(
    __dirname,
    '../../../../../src/content/blog/firecrawl-alternatives.md'
  ),
  'utf8'
)

const numberedOptions = [...POST.matchAll(/^### \d\. (.+)$/gm)].map(
  ([, name]) => name
)

describe('Firecrawl alternatives post', () => {
  test('lists as many options as its title promises', () => {
    expect(POST).toMatch(/^metaTitle: '7 Best/m)
    expect(numberedOptions).toHaveLength(7)
  })

  test('has a billing row for Firecrawl and for every option', () => {
    const rows = PROVIDERS.map(({ name }) => name.replace(' Cloud', ''))
    expect(rows.toSorted()).toEqual(
      ['Firecrawl', ...numberedOptions].toSorted()
    )
  })

  test('backs the long PDF example: Microlink covers the job for less', () => {
    expect(PDF_JOB).toEqual({
      reports: '2,000',
      pages: 40,
      credits: '80,000',
      firecrawlPrice: '$99',
      microlinkPrice: '$19',
      microlinkPlan: 'Hobby'
    })
  })

  test('says where every option falls short, Microlink included', () => {
    expect(POST.match(/\*\*Where it falls short:\*\*/g)).toHaveLength(
      numberedOptions.length
    )
  })

  test('links to the Firecrawl page and the product', () => {
    expect(POST).toContain('(/alternative/firecrawl)')
    expect(POST).toContain('(/markdown)')
    expect(POST).not.toContain('—')
  })

  test('renders what each provider bills', () => {
    const text = textOf(renderMarkup(<BillingTable />))
    expect(text).toContain('1 request per URL, whatever it returns')
    expect(text).toContain('$19 for 2,000 requests')
  })
})
