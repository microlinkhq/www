import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { ImagesResult } from '../../../../../../src/components/pages/image-extractor/result'
import { DownloadNotice } from '../../../../../../src/components/pages/image-extractor/result/download-notice'
import { renderMarkup } from '../../../../../utils/render-markup'

const styledDiv = vi.hoisted(() => async () => {
  const { styleOf } = await import('../../../../../utils/style-of')
  return {
    default: ({ css, children }) => (
      <div data-style={css && styleOf(css)}>{children}</div>
    )
  }
})

vi.mock('components/elements/Box', styledDiv)
vi.mock('components/elements/Flex', styledDiv)
vi.mock('components/elements/Text', styledDiv)

const PHONE = null
const SCREENS = [
  PHONE,
  '@media screen and (min-width: 600px)',
  '@media screen and (min-width: 768px)',
  '@media screen and (min-width: 1200px)'
]

const sideMargins = element =>
  Array.from(
    renderMarkup(element).matchAll(/data-style="([^"]*)"/g),
    ([, style]) => JSON.parse(style.replaceAll('&quot;', '"'))
  )
    .map(style =>
      SCREENS.map(screen =>
        screen ? style[screen]?.paddingLeft : style.paddingLeft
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

const UNTIL_DESKTOP = ['16px', '16px', '16px', '0px']

describe('image results side margin', () => {
  test('the title row and the grid keep it until the desktop layout', () => {
    expect(
      sideMargins(
        <ImagesResult images={[IMAGE]} pageUrl='https://www.example.com' />
      )
    ).toEqual([UNTIL_DESKTOP, UNTIL_DESKTOP])
  })

  test('the download notice and its button keep it too', () => {
    const downloads = {
      blocked: [IMAGE],
      failed: [],
      saved: 1,
      downloadBlocked: () => {}
    }

    expect(sideMargins(<DownloadNotice downloads={downloads} />)).toEqual([
      UNTIL_DESKTOP,
      UNTIL_DESKTOP
    ])
  })
})
