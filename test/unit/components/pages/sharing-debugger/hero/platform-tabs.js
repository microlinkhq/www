import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { describe, expect, test } from 'vitest'

import themeSpec from '../../../../../../src/theme'
import {
  PREVIEW_PANEL_ID,
  PlatformTabs,
  platformTabId
} from '../../../../../../src/components/pages/sharing-debugger/hero/platform-tabs'
import { PreviewGrid } from '../../../../../../src/components/pages/sharing-debugger/hero/preview-grid'
import { PREVIEWS } from '../../../../../../src/components/pages/sharing-debugger/preview'
import { renderMarkup } from '../../../../../utils/render-markup'

const PLATFORMS = Object.entries(PREVIEWS)

const METADATA = {
  url: 'https://stripe.com/',
  title: 'Stripe',
  description: 'Financial infrastructure for the internet',
  publisher: 'Stripe',
  image: { url: 'https://stripe.com/og.png' },
  logo: { url: 'https://stripe.com/logo.png' }
}

const renderTabs = selectedPlatform => (
  <PlatformTabs
    selectedPlatform={selectedPlatform}
    setSelectedPlatform={() => {}}
  />
)

const tabsOf = html =>
  [
    ...html.matchAll(
      /<button[^>]*id="([^"]+)"[^>]*role="tab"[^>]*aria-selected="(\w+)"[^>]*aria-controls="([^"]+)"[^>]*>(.*?)<\/button>/g
    )
  ].map(([, id, selected, panel, content]) => ({
    id,
    selected,
    panel,
    title: content.match(
      /<span[^>]*title="([^"]+)"[^>]*aria-hidden="true"[^>]*><svg/
    )?.[1],
    label: content.replace(/<[^>]+>/g, '')
  }))

describe('sharing debugger PlatformTabs', () => {
  test('renders one icon tab per platform, named for screen readers, all controlling the one preview panel', () => {
    const html = renderMarkup(renderTabs('slack'))
    expect(html).toMatch(/role="tablist"[^>]*aria-label="Preview platforms"/)
    expect(tabsOf(html)).toEqual(
      PLATFORMS.map(([key, { name }]) => ({
        id: platformTabId(key),
        selected: String(key === 'slack'),
        panel: PREVIEW_PANEL_ID,
        title: name,
        label: name
      }))
    )
  })

  test('keeps the platform names off screen with a doubled selector', () => {
    const sheet = new ServerStyleSheet()
    try {
      const html = renderToStaticMarkup(
        sheet.collectStyles(
          <ThemeProvider theme={themeSpec}>{renderTabs('slack')}</ThemeProvider>
        )
      )
      const css = sheet.getStyleTags()
      PLATFORMS.forEach(([, { name }]) => {
        const [, classes] = html.match(
          new RegExp(
            `<span class="([^"]+)">${name.replace(/[()]/g, '\\$&')}</span>`
          )
        )
        const hidden = classes
          .split(' ')
          .map(cls => css.match(new RegExp(`\\.${cls}\\.${cls}\\{([^}]*)\\}`)))
          .find(Boolean)
        expect(hidden?.[1]).toMatch(/position:absolute/)
        expect(hidden?.[1]).toMatch(/clip:rect\(0,\s*0,\s*0,\s*0\)/)
      })
    } finally {
      sheet.seal()
    }
  })

  test.each(PLATFORMS.map(([key]) => key))(
    'labels the preview panel with the selected %s tab',
    key => {
      const tabIds = tabsOf(renderMarkup(renderTabs(key))).map(({ id }) => id)
      const panel = renderMarkup(
        <PreviewGrid selectedPlatform={key} metadata={METADATA} />
      ).match(/^<section[^>]*>/)[0]
      expect(panel).toContain(`id="${PREVIEW_PANEL_ID}"`)
      expect(panel).toContain('role="tabpanel"')
      const [, labelledBy] = panel.match(/aria-labelledby="([^"]+)"/)
      expect(tabIds).toContain(labelledBy)
      expect(labelledBy).toBe(platformTabId(key))
    }
  )
})
