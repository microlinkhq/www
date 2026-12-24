import React from 'react'
import { expect, test, vi } from 'vitest'

import Meta from '../../../../../src/components/elements/Meta/Meta'
import { renderMarkup } from '../../../../utils/render-markup'

let site

vi.mock('components/hook/use-site-meta', () => ({
  useSiteMetadata: () => site
}))

const render = ({ metadata, props }) => {
  site = { siteUrl: 'https://microlink.io', name: 'Microlink', ...metadata }
  return renderMarkup(<Meta title='Title' {...props} />)
}

test('a page never announces a video, since no page has one', () => {
  const video = 'https://cdn.example/video.mp4'
  const html = render({ metadata: { video }, props: { video } })
  expect(html).toContain('<meta property="og:title"')
  expect(html).not.toMatch(/player:stream|og:video/)
})
