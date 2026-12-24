import React from 'react'
import { expect, test, vi } from 'vitest'

import Meta from '../../../../../src/components/elements/Meta/Meta'
import { renderMarkup } from '../../../../utils/render-markup'

let site

vi.mock('components/hook/use-site-meta', () => ({
  useSiteMetadata: () => site
}))

test('a page never announces a video, since no page has one', () => {
  const video = 'https://cdn.example/video.mp4'
  site = { siteUrl: 'https://microlink.io', name: 'Microlink', video }
  const html = renderMarkup(<Meta title='Title' video={video} />)
  expect(html).toContain('<meta property="og:title"')
  expect(html).not.toMatch(/player:stream|og:video/)
})
