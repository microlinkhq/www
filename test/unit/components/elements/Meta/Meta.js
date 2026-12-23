import React from 'react'
import { expect, test, vi } from 'vitest'

import Meta from '../../../../../src/components/elements/Meta/Meta'
import { renderMarkup } from '../../../../utils/render-markup'

let site

vi.mock('components/hook/use-site-meta', () => ({
  useSiteMetadata: () => site
}))

const render = metadata => {
  site = { siteUrl: 'https://microlink.io', name: 'Microlink', ...metadata }
  return renderMarkup(<Meta title='Title' />)
}

test('the video tags are there only for a site with a video', () => {
  const video = 'https://cdn.example/video.mp4'
  const VIDEO_TAGS = [
    `<meta name="twitter:player:stream" content="${video}"/>`,
    `<meta property="og:video:secure_url" content="${video}"/>`
  ]
  for (const tag of VIDEO_TAGS) expect(render({ video })).toContain(tag)
  expect(render({})).not.toMatch(/player:stream|og:video/)
})
