import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'

const { actionProps, trackEvent } = vi.hoisted(() => ({
  actionProps: [],
  trackEvent: vi.fn()
}))

vi.mock('helpers/template', () => ({ template: value => value }))
vi.mock('helpers/gtag', () => ({ trackEvent }))
vi.mock('components/pages/embed', () => ({
  InteractiveExample: () => <div data-demo='interactive-example' />
}))
vi.mock('components/patterns/ProductStory/alternative-hero-actions', () => ({
  AlternativeHeroActions: props => {
    actionProps.push(props)
    return null
  }
}))

const { LinkPreviewAlternativeHero } = await import(
  '../../../../../src/components/pages/link-preview/alternative-hero'
)
const { LINK_PREVIEW_HREF, LINK_PREVIEW_LABEL } = await import(
  '../../../../../src/components/pages/link-preview/alternative'
)

const renderHero = slug => {
  actionProps.length = 0
  const html = renderMarkup(
    <LinkPreviewAlternativeHero
      slug={slug}
      competitor='Acme'
      headline='with no limits'
      caption='Lead copy.'
    />
  )
  return { html, actions: actionProps.at(-1) }
}

describe('LinkPreviewAlternativeHero', () => {
  test('names the competitor, the headline, the lead and the demo', () => {
    const { html } = renderHero('acme')
    const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]
    expect(heading.replace(/<[^>]+>/g, '')).toBe(
      'The Acme alternative with no limits'
    )
    expect(html).toContain('Lead copy.')
    expect(html).toContain('data-demo="interactive-example"')
  })

  test.each(['renderkit', 'linkpreview', 'opengraph'])(
    'tags the %s signup CTA and tracks the click under its slug',
    slug => {
      trackEvent.mockClear()
      const { actions } = renderHero(slug)
      expect(actions.cta).toBe(`alternative-${slug}:hero`)
      expect(actions.secondaryHref).toBe(LINK_PREVIEW_HREF)
      expect(actions.secondaryLabel).toBe(LINK_PREVIEW_LABEL)
      actions.onClick()
      expect(trackEvent).toHaveBeenCalledWith('alternative cta', {
        competitor: slug
      })
    }
  )
})
