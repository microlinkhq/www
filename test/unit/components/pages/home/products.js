import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { PRODUCTS } from '../../../../../src/components/pages/home/catalog'
import Products from '../../../../../src/components/pages/home/products?css-prop'
import { COLOR_ROLES } from '../../../../../src/helpers/design-md-tokens'
import { BrandPreview } from '../../../../../src/components/pages/home/brand-preview'
import { colors } from '../../../../../src/theme'
import { renderMarkup, textOf } from '../../../../utils/render-markup'
import { ancestorsOf, styledTree } from '../../../../utils/styled-tree'

vi.mock('yaml', () => {
  throw new Error('yaml must stay out of the home page bundle')
})

describe('home products grid', () => {
  test('the brand card links to the docs and shows the preview', () => {
    const html = renderMarkup(<Products />)
    expect(html).toContain(`href="${PRODUCTS.brand.href}"`)
    expect(textOf(html)).toContain(
      PRODUCTS.brand.description.replace('&', '&amp;')
    )
    expect(textOf(html)).toContain('primary button')
  })

  test('brand is the only card that sells logos', () => {
    const cards = renderMarkup(<Products />).match(/<h3[^>]*>[^<]*<\/h3>/g)
    const titles = cards.map(card => textOf(card).trim())
    expect(titles).toContain('Brand')
    expect(titles).not.toContain('Logo')
  })

  test('the brand preview names only color roles the API returns', () => {
    const roles = COLOR_ROLES.map(([field]) => field)
    const shown = [
      ...renderMarkup(<BrandPreview />).matchAll(/title="(\w+)"/g)
    ].map(([, role]) => role)
    expect(shown.length).toBeGreaterThan(0)
    expect(roles).toEqual(expect.arrayContaining(shown))
  })
})

const grid = styledTree(<Products />)
const contains = (node, name) =>
  node.nodeName === name || node.childNodes.some(child => contains(child, name))
const linkOf = node => node.childNodes.find(child => child.nodeName === 'A')
const cards = grid
  .all(node => node.nodeName === 'A' && contains(node, 'H3'))
  .map(node => node.parentNode)
const titleOf = card =>
  grid.find(node => node.nodeName === 'H3' && ancestorsOf(node).includes(card))
    .textContent
const card = title => cards.find(node => titleOf(node) === title)
const inside = (title, predicate) =>
  grid.all(node => ancestorsOf(node).includes(card(title)) && predicate(node))
const withText = text => node => node.textContent === text
const linkless = node => node.nodeName === 'SVG' && node.parentNode !== null

describe('a product card', () => {
  test('keeps its text color on hover, so the preview keeps its own', () => {
    expect(grid.styleOf(card('PDF'), ':hover')).toContain(
      `color:${colors.black}`
    )
  })

  test('shows its accent on hover, and moves only when motion is allowed', () => {
    const hoverIn = query => grid.mediaStyleOf(card('PDF'), query, ':hover')
    expect(hoverIn('hover:hover')).toMatch(/border-color:[^;]+;box-shadow:/)
    expect(hoverIn('no-preference')).toBe('transform:translateY(-1px);')
    expect(grid.styleOf(card('PDF'), ':hover')).not.toContain('transform')
  })

  test('tints its arrow on hover, and nudges it when motion is allowed', () => {
    const [arrow] = inside(
      'PDF',
      node => node.attributes['aria-hidden'] === 'true' && linkless(node)
    )
    const hoverIn = query =>
      arrow.attributes.class
        .split(' ')
        .map(name => grid.mediaStyleOf(card('PDF'), query, `:hover .${name}`))
        .join('')
    expect(hoverIn('hover:hover')).toMatch(/(^|;)color:/)
    expect(hoverIn('no-preference')).toBe('transform:translate(2px,-2px);')
  })

  test('has an icon, a title and one arrow', () => {
    expect(cards.length).toBeGreaterThan(10)
    for (const node of cards) {
      expect(contains(node, 'SVG')).toBe(true)
      expect(linkOf(node).attributes.href).toMatch(/^\//)
    }
  })
})

describe('the file conversion preview', () => {
  const TITLE = 'File conversion'

  test('Microlink is a round node with its logo and no text', () => {
    const [logo] = inside(TITLE, node => node.attributes.alt === 'Microlink')
    const style = grid.styleOf(logo.parentNode)
    const [, width] = style.match(/width:(\d+px)/)
    expect(style).toContain(`height:${width}`)
    expect(style).toContain('border-radius:50%')
    expect(logo.parentNode.textContent).toBe('')
  })

  test('each output shows the label and icon of its product', () => {
    for (const { label } of [
      PRODUCTS.html,
      PRODUCTS.markdown,
      PRODUCTS.text,
      PRODUCTS.pdf
    ]) {
      const [output] = inside(TITLE, withText(label))
      expect(contains(output, 'SVG')).toBe(true)
    }
  })

  test('the flow scrolls inside its card instead of shrinking', () => {
    const wide = inside(TITLE, node =>
      /min-width:\d{3,}px/.test(grid.styleOf(node))
    )[0]
    expect(grid.styleOf(wide.parentNode)).toContain('overflow-x:auto')
  })
})

describe('the PDF preview', () => {
  test('goes from a URL to a PDF', () => {
    const [url] = inside(
      'PDF',
      node =>
        node.nodeName === 'SPAN' && node.textContent === 'https://microlink.io'
    )
    const [pdf] = inside('PDF', withText('PDF')).filter(
      node => grid.indexOf(node) > grid.indexOf(url)
    )
    expect(pdf).toBeDefined()
    const [, arrow] = url.parentNode.parentNode.childNodes
    expect(arrow.nodeName).toBe('SVG')
    expect(grid.styleOf(arrow)).toContain('display:none')
    expect(grid.mediaStyleOf(arrow, 'min-width')).toContain('display:block')
  })

  test('the sheet keeps its content and its folded corner inside', () => {
    const [heading] = inside('PDF', withText('MicrolinkAPI Reference'))
    const sheet = ancestorsOf(heading).find(node =>
      grid.styleOf(node).includes('overflow:hidden')
    )
    const fold = sheet.childNodes.at(-1)
    expect(grid.styleOf(fold)).toMatch(/right:0px;bottom:0px;/)
  })
})

test('the text preview shows the extracted text', () => {
  expect(card('Text').textContent).toContain('No noise, just AI-ready content.')
})
