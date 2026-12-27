import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Hero } from '../../../../../src/components/pages/image-extractor/hero'
import { ImagesResult } from '../../../../../src/components/pages/image-extractor/result'
import { DownloadNotice } from '../../../../../src/components/pages/image-extractor/result/download-notice'
import { renderMarkup } from '../../../../utils/render-markup'

const styledDiv = vi.hoisted(() => async () => {
  const { styleOf } = await import('../../../../utils/style-of')
  return {
    default: ({ css, children }) => (
      <div data-style={css && styleOf(css)}>{children}</div>
    )
  }
})
const nothing = vi.hoisted(() => () => ({ default: () => null }))

vi.mock('components/elements/Box', styledDiv)
vi.mock('components/elements/Flex', styledDiv)
vi.mock('components/elements/Text', styledDiv)
vi.mock('components/elements/Heading', nothing)
vi.mock('components/patterns/Caption/Caption', nothing)
vi.mock('components/patterns/Tools/ToolHighlights', () => ({
  ToolHighlights: () => null
}))
vi.mock('components/patterns/Tools/UrlForm', () => ({ UrlForm: () => null }))
vi.mock('components/patterns/Tools/ToolExamples', () => ({
  ToolExamples: () => null
}))
vi.mock('components/patterns/Tools/ToolLoadingState', () => ({
  ToolLoadingState: () => null
}))
vi.mock('components/hook/use-referrer-policy', () => ({
  useReferrerPolicy: () => {}
}))
vi.mock(
  '../../../../../src/components/pages/image-extractor/hero/use-image-extractor-state',
  () => ({
    useImageExtractorState: () => ({ inputUrl: '', isLoading: true })
  })
)

const PHONE = null
const SCREENS = [
  PHONE,
  '@media screen and (min-width: 600px)',
  '@media screen and (min-width: 768px)',
  '@media screen and (min-width: 1200px)'
]

const perScreen = (element, property) =>
  Array.from(
    renderMarkup(element).matchAll(/data-style="([^"]*)"/g),
    ([, style]) => JSON.parse(style.replaceAll('&quot;', '"'))
  )
    .map(style =>
      SCREENS.map(screen =>
        screen ? style[screen]?.[property] : style[property]
      )
    )
    .filter(([, ...widerScreens]) => widerScreens.some(Boolean))

const IMAGE = {
  url: 'https://cdn.example/a.png',
  inline: false,
  filename: 'a.png',
  format: 'png',
  width: 20,
  height: 10,
  size: '2 kB'
}

const PADDED_UNTIL_DESKTOP = ['16px', '16px', '16px', '0px']
const CARD_INSET_ON_TABLET = ['0px', '0px', '16px', '0px']

const imagesResult = images => (
  <ImagesResult images={images} pageUrl='https://www.example.com' />
)

describe('image extractor side margin', () => {
  test('the title row and the grid keep it until the desktop layout', () => {
    expect(perScreen(imagesResult([IMAGE]), 'paddingLeft')).toEqual([
      PADDED_UNTIL_DESKTOP,
      PADDED_UNTIL_DESKTOP
    ])
  })

  test('the download notice and its button keep it too', () => {
    const downloads = {
      blocked: [IMAGE],
      failed: [],
      saved: 1,
      downloadBlocked: () => {}
    }

    expect(
      perScreen(<DownloadNotice downloads={downloads} />, 'paddingLeft')
    ).toEqual([PADDED_UNTIL_DESKTOP, PADDED_UNTIL_DESKTOP])
  })

  test.each([
    ['empty result', imagesResult([])],
    ['loading', <Hero key='hero' />]
  ])('the %s card keeps off the screen edges on tablets', (_, element) => {
    for (const side of ['marginLeft', 'marginRight']) {
      expect(perScreen(element, side)).toEqual([CARD_INSET_ON_TABLET])
    }
  })
})
