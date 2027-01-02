import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  BillingTable,
  FIRECRAWL_AI_CREDITS,
  MICROLINK_RATE,
  PROVIDERS
} from '../../../../../src/components/pages/blog/apify-alternatives'
import * as postModule from '../../../../../src/components/pages/blog/apify-alternatives'
import { PROVIDERS as FIRECRAWL_POST_PROVIDERS } from '../../../../../src/components/pages/blog/firecrawl-alternatives'
import { FAQ_ITEMS as ALTERNATIVES_FAQ } from '../../../../../src/components/pages/alternatives/shared'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const readPost = slug =>
  fs.readFileSync(
    path.resolve(__dirname, `../../../../../src/content/blog/${slug}.md`),
    'utf8'
  )

const POST = readPost('apify-alternatives')

const numberedOptions = [...POST.matchAll(/^### \d\. (.+)$/gm)].map(
  ([, name]) => name
)

describe('Apify alternatives post', () => {
  test('exports every name the post imports from its module', () => {
    const [, names] = POST.match(
      /^import \{ (.+) \} from 'components\/pages\/blog\/apify-alternatives'$/m
    )
    names.split(', ').forEach(name => expect(postModule[name]).toBeDefined())
  })

  test('lists as many options as its title promises', () => {
    expect(POST).toMatch(/^metaTitle: '7 Best/m)
    expect(numberedOptions).toHaveLength(7)
  })

  test('has a billing row for Apify and for every option', () => {
    expect(PROVIDERS.map(({ name }) => name).toSorted()).toEqual(
      ['Apify', ...numberedOptions].toSorted()
    )
  })

  test('says when to pick every option and where it falls short', () => {
    expect(POST.match(/^\*\*Pick it /gm)).toHaveLength(numberedOptions.length)
    expect(POST.match(/^\*\*Where it falls short:\*\*/gm)).toHaveLength(
      numberedOptions.length
    )
  })

  test('quotes the Microlink rate of the plan that covers 10,000 pages', () => {
    expect(MICROLINK_RATE).toEqual({
      plan: 'Plus',
      requests: '10,000',
      price: '$59',
      perThousand: '$5.90'
    })
  })

  test('takes the AI cost of a page from the Firecrawl comparison', () => {
    expect(FIRECRAWL_AI_CREDITS).toBe(5)
  })

  test('agrees with the Firecrawl post on the providers both list', () => {
    const shared = PROVIDERS.filter(({ name }) =>
      FIRECRAWL_POST_PROVIDERS.some(provider => provider.name === name)
    )
    expect(shared.map(({ name }) => name).toSorted()).toEqual([
      'Apify',
      'Firecrawl',
      'Microlink'
    ])
    shared.forEach(({ href, ...billing }) =>
      expect(FIRECRAWL_POST_PROVIDERS).toContainEqual(
        expect.objectContaining(billing)
      )
    )
  })

  test('links the Microlink row to the scraping page', () => {
    expect(renderMarkup(<BillingTable />)).toContain('href="/scraping"')
  })

  test('renders what each provider bills', () => {
    const text = textOf(renderMarkup(<BillingTable />))
    expect(text).toContain('$19, all of it usage')
    expect(text).toContain('$19 for 2,000 requests')
    expect(text).toContain('$20 for 100 browser hours')
    expect(text).toContain('Octoparse')
    expect(text).toContain('2,000 rows a month')
    expect(text).toContain('Pay as you go')
  })

  test('is linked from the /alternative FAQ and the Firecrawl post', () => {
    const answers = ALTERNATIVES_FAQ.map(({ answer }) =>
      answer ? renderMarkup(answer) : ''
    )
    expect(answers.join('')).toContain('href="/blog/apify-alternatives"')
    expect(readPost('firecrawl-alternatives')).toContain(
      '(/blog/apify-alternatives)'
    )
  })

  test('links back to the Firecrawl post and to the product', () => {
    expect(POST).toContain('(/blog/firecrawl-alternatives)')
    expect(POST).toContain('(/scraping)')
    expect(POST).not.toContain('—')
  })
})
