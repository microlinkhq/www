import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  FeaturedToolCard,
  ToolCard
} from '../../../../../src/components/patterns/Tools/ToolCards'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/elements/Image/Image', () => ({
  default: ({ src, css }) => (
    <img src={src} data-transform={css({}).transform} />
  )
}))
vi.mock('components/elements/Video/Video', () => ({
  default: ({ src }) => <video src={src} />
}))

const Icon = () => <svg data-icon />
const TOOL = {
  title: 'Sitemap finder',
  description: 'List every page.',
  href: '/tools/sitemap',
  icon: Icon,
  image: '/images/sitemap.png'
}

describe.each([
  ['FeaturedToolCard', FeaturedToolCard],
  ['ToolCard', ToolCard]
])('%s', (_, Card) => {
  test('links the tool with its icon, copy and picture', () => {
    const html = renderMarkup(<Card {...TOOL} />)
    expect(html).toContain('href="/tools/sitemap"')
    expect(html).toContain('data-icon')
    expect(html).toContain(TOOL.title)
    expect(html).toContain(TOOL.description)
    expect(html).toContain('src="/images/sitemap.png"')
  })

  test('a preview replaces the picture', () => {
    const html = renderMarkup(<Card {...TOOL} preview={() => <b>Preview</b>} />)
    expect(html).toContain('<b>Preview</b>')
    expect(html).not.toContain('/images/sitemap.png')
  })

  test('an mp4 plays as a video', () => {
    const html = renderMarkup(<Card {...TOOL} image='/images/demo.mp4' />)
    expect(html).toContain('<video src="/images/demo.mp4"')
  })
})

test.each([
  ['ToolCard', ToolCard, {}, ['scale(1)', 'scale(1.05)']],
  ['FeaturedToolCard', FeaturedToolCard, {}, [undefined, undefined]],
  [
    'FeaturedToolCard with its own animation',
    FeaturedToolCard,
    { animation: ['scale(2)', 'scale(1.5)'] },
    ['scale(1.5)', 'scale(2)']
  ]
])('%s moves its picture on hover', async (_, Card, props, transforms) => {
  const page = await mountInFakeDom(<Card {...TOOL} {...props} />)
  const transform = () =>
    page.props(page.all(node => node.nodeName === 'IMG')[0])['data-transform']
  const card = page.all(node => page.props(node)?.onTouchStart)[0]
  const [resting, hovered] = transforms
  expect(transform()).toBe(resting)
  await page.run(() => page.props(card).onTouchStart())
  expect(transform()).toBe(hovered)
  await page.run(() => page.props(card).onTouchEnd())
  expect(transform()).toBe(resting)
  await page.unmount()
})
