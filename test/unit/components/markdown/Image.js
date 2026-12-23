import React, { act } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { Image } from '../../../../src/components/markdown/Image'
import { mountInFakeDom } from '../../../utils/fake-dom'
import { styledTree } from '../../../utils/styled-tree'

const DECODES_IMAGES = {
  enhance: node => {
    node.decode = async () => {}
  }
}

let page

const mount = async props => {
  page = await mountInFakeDom(<Image alt='A desk' {...props} />, DECODES_IMAGES)
}
const images = () =>
  page
    .all(node => node.nodeName === 'IMG')
    .map(({ attributes }) => [attributes['data-icon'], attributes.src])
const swap = () => page.all(node => 'data-state' in node.attributes)[0]
const enter = () => act(async () => page.props(swap()).onMouseEnter())
const leave = () => act(async () => page.props(swap()).onMouseLeave())
const shown = () => swap().attributes['data-state']

afterEach(async () => {
  await page.unmount()
  vi.unstubAllGlobals()
})

describe('an image with a hover frame', () => {
  test('loads both frames up front, so hovering fetches nothing', async () => {
    await mount({ src: '/day.png', hoverSrc: '/night.png' })
    const frames = [
      ['a', '/day.png'],
      ['b', '/night.png']
    ]
    expect(images()).toEqual(frames)
    await enter()
    expect(images()).toEqual(frames)
  })

  test('shows the second frame only while the pointer is over it', async () => {
    await mount({ src: '/day.png', hoverSrc: '/night.png' })
    expect(shown()).toBe('a')
    await enter()
    expect(shown()).toBe('b')
    await leave()
    expect(shown()).toBe('a')
  })
})

test('the frames swap in place, without the zoom other icon swaps use', () => {
  const tree = styledTree(<Image src='/day.png' hoverSrc='/night.png' alt='' />)
  const frame = tree.find(node => 'data-state' in node.attributes)
  expect(tree.styleOf(frame)).toContain('--icon-swap-start-scale:1')
})

test('an image without a hover frame is one image', async () => {
  await mount({ src: '/day.png' })
  expect(images()).toEqual([[undefined, '/day.png']])
  expect(swap()).toBeUndefined()
})
