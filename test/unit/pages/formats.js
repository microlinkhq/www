import React from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import FormatsPage from '../../../src/pages/formats'
import { cx } from 'theme'
import { renderMarkup } from '../../utils/render-markup'

const CDN = 'https://cdn.microlink.io/file-examples'

vi.mock('../../data/formats', () => ({
  default: [
    { score: '83.33%' },
    [
      {
        url: 'https://cdn.microlink.io/file-examples/sample.aac',
        extension: 'aac',
        type: 'audio',
        size: true,
        duration: true
      },
      {
        url: 'https://cdn.microlink.io/file-examples/sample.png',
        extension: 'png',
        type: 'image',
        size: true,
        height: false,
        width: true,
        palette: true
      }
    ]
  ]
}))
vi.mock('components/patterns/Caption/Caption', async importOriginal => {
  const { compileCssProp } = await import('../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock('components/elements/Meta/Meta', () => ({ default: () => null }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))

const anchorsOf = markup =>
  Object.fromEntries(
    [...markup.matchAll(/<a [^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gs)].map(
      ([, href, content]) => [content.replace(/<[^>]*>/g, '').trim(), href]
    )
  )

const mappedListsOf = node => {
  if (!React.isValidElement(node)) return []
  return []
    .concat(node.props.children)
    .flatMap(child =>
      Array.isArray(child)
        ? [child, ...child.flatMap(mappedListsOf)]
        : mappedListsOf(child)
    )
}

const countOf = (markup, needle) => markup.split(needle).length - 1

const iconsLabelled = (markup, label) =>
  markup
    .split(`aria-label="${label}"`)
    .slice(1)
    .map(cell => cell.slice(0, cell.indexOf('</svg>')))

describe('/formats', () => {
  let markup

  beforeAll(() => {
    markup = renderMarkup(<FormatsPage />, { url: '/formats' })
  })

  it('links each format to the file it tested', () => {
    const links = anchorsOf(markup)
    expect(links.aac).toBe(`${CDN}/sample.aac`)
    expect(links.png).toBe(`${CDN}/sample.png`)
  })

  it('gives every row a unique key', () => {
    const keyLists = mappedListsOf(FormatsPage()).map(list =>
      list.map(({ key }) => key)
    )
    expect(keyLists).toContainEqual([`${CDN}/sample.aac`, `${CDN}/sample.png`])
    keyLists.forEach(keys => {
      expect(keys).not.toContain(null)
      expect(new Set(keys).size).toBe(keys.length)
    })
  })

  it('labels each result as detected, not detected or not applicable', () => {
    expect(countOf(markup, 'aria-label="Detected"')).toBe(5)
    expect(countOf(markup, 'aria-label="Not detected"')).toBe(1)
    expect(countOf(markup, 'aria-label="Not applicable"')).toBe(4)
  })

  it('draws a check for detected and a cross for not detected', () => {
    const detected = iconsLabelled(markup, 'Detected')
    const notDetected = iconsLabelled(markup, 'Not detected')
    expect(detected).toHaveLength(5)
    expect(notDetected).toHaveLength(1)
    detected.forEach(icon => {
      expect(icon).toContain('lucide-circle-check-big')
      expect(icon).toContain(`stroke="${cx('close')}"`)
    })
    notDetected.forEach(icon => {
      expect(icon).toContain('lucide-circle-x')
      expect(icon).toContain(`stroke="${cx('gray')}"`)
    })
  })

  it('shows not applicable with a dash, not a cross', () => {
    const notApplicable = markup.split('aria-label="Not applicable"').slice(1)
    expect(notApplicable).toHaveLength(4)
    notApplicable.forEach(cell => {
      const [content] = cell.split('</div>')
      expect(content).toContain('-')
      expect(content).not.toContain('lucide-circle-x')
    })
  })
})
