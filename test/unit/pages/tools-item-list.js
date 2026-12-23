import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Head as FreeToolsHead } from '../../../src/pages/free-tools'
import { Head as ToolsHead } from '../../../src/pages/tools'
import { renderMarkup } from '../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/Meta/Meta', () => ({
  default: ({ structured }) => <pre>{JSON.stringify(structured)}</pre>
}))

const itemsOf = Head => {
  const json = renderMarkup(<Head />)
    .replace(/<\/?pre>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
  return JSON.parse(json)[0].mainEntity.itemListElement
}

describe('tool lists for search engines', () => {
  test('/tools names the tools a visitor can open', () => {
    const urls = itemsOf(ToolsHead).map(item => item.url)
    expect(urls).toContain('https://microlink.io/tools/website-screenshot')
    expect(urls).toContain('https://microlink.io/tools/design-md')
  })

  test('/free-tools numbers each tool once', () => {
    const items = itemsOf(FreeToolsHead)
    expect(items.map(item => item.position)).toEqual(
      items.map((_, index) => index + 1)
    )
    expect(new Set(items.map(item => item.url)).size).toBe(items.length)
  })
})
