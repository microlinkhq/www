import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import ChromeExtensionBanner, {
  ChromeExtensionBannerCompact,
  ScreenshotExtensionBanner,
  SharingDebuggerExtensionBanner
} from '../../../../../src/components/patterns/ChromeExtensionBanner/ChromeExtensionBanner'
import { textOf, renderMarkup } from '../../../../utils/render-markup'
import { stylesOf } from '../../../../utils/styles-of'

const { buttons, clicks, trackEvent } = vi.hoisted(() => ({
  buttons: [],
  clicks: [],
  trackEvent: vi.fn()
}))

vi.mock('helpers/gtag', () => ({ trackEvent }))
vi.mock('components/elements/Button/Button', () => ({
  Button: ({
    as: Tag = 'button',
    href,
    target,
    rel,
    onClick,
    css,
    children
  }) => {
    buttons.push(css)
    clicks.push(onClick)
    return (
      <Tag data-install href={href} target={target} rel={rel}>
        {children}
      </Tag>
    )
  }
}))

const EM_DASH = '—'

const BANNERS = {
  ChromeExtensionBanner,
  ChromeExtensionBannerCompact,
  ScreenshotExtensionBanner,
  SharingDebuggerExtensionBanner
}

describe('Chrome extension banners', () => {
  test.each(Object.entries(BANNERS))(
    '%s default copy has no em dash',
    (_, Banner) => {
      const markup = renderMarkup(<Banner />)
      expect(markup.length).toBeGreaterThan(0)
      expect(markup).not.toContain(EM_DASH)
    }
  )
})

const STORE = 'https://chromewebstore.google.com/detail'

const INSTALLS = [
  [
    'ChromeExtensionBanner',
    `${STORE}/microlink-website-to-pdf/ljffiabcijcclcicihhjmoibjjnlkdon`,
    '/extensions/chrome/website-pdf',
    'pdf extension install'
  ],
  [
    'ChromeExtensionBannerCompact',
    `${STORE}/microlink-website-to-pdf/ljffiabcijcclcicihhjmoibjjnlkdon`,
    '/extensions/chrome/website-pdf',
    'pdf extension install'
  ],
  [
    'ScreenshotExtensionBanner',
    `${STORE}/microlink-web-page-screen/lcoeiekhoinlbhknghmmjfoaklkfpjhc`,
    '/extensions/chrome/website-screenshot',
    'screenshot extension install'
  ],
  [
    'SharingDebuggerExtensionBanner',
    `${STORE}/microlink-sharing-debugge/dbdnofdiilddkpnplkfififcmiincnln`,
    '/extensions/chrome/sharing-debugger',
    'sharing debugger extension install'
  ]
]

test.each(INSTALLS)(
  '%s installs its own extension and links to its page',
  (name, storeUrl, landingPath, eventName) => {
    clicks.length = 0
    const Banner = BANNERS[name]
    const markup = renderMarkup(<Banner />)

    expect(markup).toContain(
      `<a data-install="true" href="${storeUrl}" target="_blank" rel="nofollow noopener noreferrer">`
    )
    expect(markup).toContain(`href="${landingPath}"`)
    clicks[0]()
    expect(trackEvent).toHaveBeenLastCalledWith(eventName)
  }
)

test.each([
  ['ChromeExtensionBanner', '/pdf', 'conversions'],
  ['ScreenshotExtensionBanner', '/screenshot', 'screenshots'],
  ['SharingDebuggerExtensionBanner', '/metadata', 'checks']
])('%s sells its own API', (name, apiPath, unit) => {
  const Banner = BANNERS[name]
  const markup = renderMarkup(<Banner />)

  expect(markup).toContain(`href="${apiPath}#pricing"`)
  expect(textOf(markup)).toMatch(
    new RegExp(`\\d+ ${unit}/day included\\. Need serious volume\\?`)
  )
  expect(textOf(markup)).toMatch(
    new RegExp(`Upgrade for up to [\\d,]+ ${unit} per month`)
  )
})

test.each([
  ['ChromeExtensionBanner', 'Convert websites to PDF right from Chrome'],
  ['ScreenshotExtensionBanner', 'Capture screenshots right from Chrome']
])('%s has a title of its own that a page can replace', (name, title) => {
  const Banner = BANNERS[name]

  expect(textOf(renderMarkup(<Banner />))).toContain(title)
  const replaced = textOf(
    renderMarkup(<Banner title='Bigger batches' description='Read on' />)
  )
  expect(replaced).toContain('Bigger batches')
  expect(replaced).toContain('Read on')
  expect(replaced).not.toContain(title)
})

test('the screenshot banner pitches the extension by default', () => {
  expect(textOf(renderMarkup(<ScreenshotExtensionBanner />))).toContain(
    'Skip the tab switching'
  )
})

test.each([
  ['ChromeExtensionBanner', { width: '100%' }],
  ['ChromeExtensionBannerCompact', { flexShrink: 0 }]
])('%s passes the layout of its install button through', (name, styles) => {
  buttons.length = 0
  const Banner = BANNERS[name]
  renderMarkup(<Banner />)

  expect(stylesOf(buttons[0])).toEqual(styles)
})

test('the compact banner takes the layout its page gives it', () => {
  expect(
    renderMarkup(<ChromeExtensionBannerCompact data-placement='playground' />)
  ).toContain('data-placement="playground"')
})

test('a page can replace the highlights of the PDF banner', () => {
  const text = textOf(
    renderMarkup(<ChromeExtensionBanner highlights={['Only this one']} />)
  )

  expect(text).toContain('Only this one')
  expect(text).not.toContain('PDFs bundled in one ZIP')
})
