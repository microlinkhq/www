import React from 'react'
import { describe, expect, test } from 'vitest'

import { ProviderEmbed } from '../../../../../src/components/patterns/ProviderEmbed'
import {
  DEFAULT_FRAME_HEIGHT,
  frameMarkup
} from '../../../../../src/components/patterns/ProviderEmbed/frame-markup'
import { decodeEntities } from '../../../../../src/helpers/decode-entities'
import { renderMarkup } from '../../../../utils/render-markup'

const WIDGET = '<blockquote class="post">A "post"</blockquote>'
const SCRIPTS = [{ src: 'https://widget.example/embed.js', async: true }]
const ONE_FRAME = /^<iframe [^<>]*><\/iframe>$/

const attribute = (markup, name) => {
  const [, value] =
    markup.match(new RegExp(`<iframe[^>]* ${name}="([^"]*)"`, 'i')) ?? []
  return value === undefined ? undefined : decodeEntities(value)
}

describe('the copied code of a widget', () => {
  const markup = frameMarkup({ html: WIDGET, scripts: SCRIPTS })

  test('is one frame, with no provider markup or script around it', () => {
    expect(markup).toMatch(ONE_FRAME)
  })

  test.each(['src', 'sandbox', 'allow', 'title'])(
    'has the same %s as the preview',
    name => {
      const preview = renderMarkup(
        <ProviderEmbed html={WIDGET} scripts={SCRIPTS} />
      )
      expect(attribute(markup, name)).toBeTruthy()
      expect(attribute(markup, name)).toBe(attribute(preview, name))
    }
  )

  test('takes the measured height, or a default before there is one', () => {
    expect(attribute(markup, 'height')).toBe(String(DEFAULT_FRAME_HEIGHT))
    expect(
      attribute(
        frameMarkup({ html: WIDGET, scripts: SCRIPTS, height: 731 }),
        'height'
      )
    ).toBe('731')
  })
})

describe('the copied code of a player', () => {
  test('keeps its address, size and responsive wrapper', () => {
    expect(
      frameMarkup({
        html: '<div style="position:relative;padding-bottom:56.25%"><iframe src="//player.example/v/1?a=1&amp;b=2" width="640" title="A &quot;video&quot;" allowfullscreen style="aspect-ratio:16 / 9"></iframe></div>',
        scripts: []
      })
    ).toBe(
      '<div style="position:relative;padding-bottom:56.25%"><iframe src="https://player.example/v/1?a=1&amp;b=2" title="A &quot;video&quot;" width="640" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy" style="max-width:100%;border:0;aspect-ratio:16 / 9"></iframe></div>'
    )
  })

  test('drops attributes that are not about showing the player', () => {
    const markup = frameMarkup({
      html: '<iframe src="https://player.example/v/1" onload="track()" data-id="7"></iframe>'
    })
    expect(markup).toMatch(ONE_FRAME)
    expect(markup).not.toMatch(/onload|track|data-id/)
  })
})
