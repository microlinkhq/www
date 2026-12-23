import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Head as FreeToolsHead } from '../../../src/pages/free-tools'
import { Head as ToolsHead } from '../../../src/pages/tools'
import { TOOLS } from '../../../src/components/patterns/Tools/toolCatalog'
import { renderMarkup } from '../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/Meta/Meta', () => ({
  default: ({ structured }) => <pre>{JSON.stringify(structured)}</pre>
}))

const CATALOG = TOOLS.flatMap(section => section.tools)

const itemsOf = Head => {
  const json = renderMarkup(<Head />)
    .replace(/<\/?pre>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
  return JSON.parse(json)[0].mainEntity.itemListElement
}

describe('tool lists for search engines', () => {
  test('/tools names every tool in the catalog', () => {
    expect(itemsOf(ToolsHead).map(({ url, name }) => [url, name])).toEqual(
      CATALOG.map(tool => [`https://microlink.io${tool.href}`, tool.title])
    )
  })

  test('/free-tools lists the same tools', () => {
    expect(itemsOf(FreeToolsHead)).toEqual(itemsOf(ToolsHead))
  })

  test('/free-tools numbers each tool once', () => {
    const items = itemsOf(FreeToolsHead)
    expect(items.map(item => item.position)).toEqual(
      items.map((_, index) => index + 1)
    )
    expect(new Set(items.map(item => item.url)).size).toBe(items.length)
  })
})
