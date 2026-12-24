import { describe, expect, test } from 'vitest'
import { FAQ_ITEMS } from '../../../../../src/components/pages/video-downloader/faq'
import { renderMarkup } from '../../../../utils/render-markup'

const render = () =>
  renderMarkup(
    FAQ_ITEMS.find(({ question }) => question.startsWith('Which sites')).answer,
    { url: '/tools/video-downloader' }
  )

describe('VideoFaq', () => {
  test('the free key link says which page the visitor came from', () => {
    expect(render()).toContain(
      'dashboard.microlink.io/signup?from=/tools/video-downloader&amp;cta=video-downloader-faq'
    )
  })
})
