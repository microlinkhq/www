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

  const heightWith = measuredFrame =>
    attribute(
      frameMarkup({ html: WIDGET, scripts: SCRIPTS, measuredFrame }),
      'height'
    )

  test('takes the height measured on this document', () => {
    const src = attribute(markup, 'src')
    expect(heightWith({ src, height: 731 })).toBe('731')
  })

  test('is never shorter than the frame the preview shows', () => {
    const src = attribute(markup, 'src')
    expect(heightWith({ src, height: 150 })).toBe('240')
  })

  test.each([
    ['before there is a measurement', undefined],
    ['after one from another document', { src: 'data:,', height: 731 }]
  ])('takes a default height %s', (_, measuredFrame) => {
    expect(heightWith(measuredFrame)).toBe(String(DEFAULT_FRAME_HEIGHT))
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
      '<div style="position:relative;padding-bottom:56.25%"><iframe src="https://player.example/v/1?a=1&amp;b=2" title="A &quot;video&quot;" width="640" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy" style="display:block;max-width:100%;margin-inline:auto;border:0;aspect-ratio:16 / 9"></iframe></div>'
    )
  })

  test('writes a wrapper with no layout of its own as a plain one', () => {
    expect(
      frameMarkup({
        html: '<div class="player"><iframe src="https://player.example/v/1"></iframe></div>'
      })
    ).toMatch(/^<div><iframe [^<>]*><\/iframe><\/div>$/)
  })

  test('drops attributes that are not about showing the player', () => {
    const markup = frameMarkup({
      html: '<iframe src="https://player.example/v/1" onload="track()" data-id="7"></iframe>'
    })
    expect(markup).toMatch(ONE_FRAME)
    expect(markup).not.toMatch(/onload|track|data-id/)
  })

  test('keeps an empty sandbox, and adds no permission it lacks', () => {
    const markup = frameMarkup({
      html: '<iframe src="https://player.example/v/1" sandbox=""></iframe>'
    })
    expect(markup).toContain(' sandbox=""')
    expect(markup).not.toMatch(/allowfullscreen| allow=|scrolling|width="/)
  })

  const PLAYER_SRC = 'https://player.example/v/1'
  const BOXED =
    /^<div style="position:relative;width:100%;contain:layout paint">.*<\/div>$/

  test.each([
    ['fixed', `<iframe src="${PLAYER_SRC}" style="position:fixed"></iframe>`],
    [
      'absolute',
      `<div style="padding-bottom:56.25%"><iframe src="${PLAYER_SRC}" style="position:Absolute"></iframe></div>`
    ],
    [
      'inside a fixed wrapper',
      `<div style="position:fixed"><iframe src="${PLAYER_SRC}"></iframe></div>`
    ]
  ])('keeps a player that is %s inside the preview box', (_, html) => {
    expect(frameMarkup({ html })).toMatch(BOXED)
  })

  test('adds no box to a player that stays in the flow', () => {
    expect(
      frameMarkup({
        html: `<iframe src="${PLAYER_SRC}" style="position:relative"></iframe>`
      })
    ).toMatch(ONE_FRAME)
  })

  test('caps the width of a player the preview caps', () => {
    expect(
      frameMarkup({
        html: '<iframe src="https://www.nytimes.com/svc/oembed/?url=a" style="max-width:600px"></iframe>'
      })
    ).toContain('max-width:min(100%,440px)')
  })
})
