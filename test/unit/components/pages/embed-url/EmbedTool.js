import { describe, expect, test } from 'vitest'

import React from 'react'

import {
  CARD_STYLE_SCROLLABLE,
  EDITOR_PANEL_ID,
  EDITOR_TAB_OPTIONS,
  PREVIEW_FORMATS,
  THEME_SEGMENTS,
  cardVariantOptions,
  editorTabId,
  previewFormatOf,
  useCardFromFormat
} from '../../../../../src/components/pages/embed-url/EmbedTool'
import { SegmentedControl } from '../../../../../src/components/elements/SegmentedControl/SegmentedControl'
import {
  CARD_VARIANTS,
  THEME_OPTIONS
} from '../../../../../src/helpers/link-card'
import { renderMarkup } from '../../../../utils/render-markup'

describe('EmbedTool switchers', () => {
  test('one card style option per variant, its thumbnail marked when active', () => {
    const [active] = CARD_VARIANTS
    const options = cardVariantOptions(active.id)
    expect(options.map(option => option.value)).toEqual(
      CARD_VARIANTS.map(variant => variant.id)
    )
    options.forEach(option => {
      const thumb = option.label.props.children[0]
      expect(thumb.props.active).toBe(option.value === active.id)
    })
    expect(renderMarkup(options[0].label)).toContain(active.label)
    expect(CARD_STYLE_SCROLLABLE).toBe(true)
    expect(
      renderMarkup(
        <SegmentedControl
          name='Card style'
          options={options}
          value={active.id}
          onChange={() => {}}
          scrollable={CARD_STYLE_SCROLLABLE}
        />
      )
    ).toMatch(
      /<div[^>]*>\s*<div[^>]*role="radiogroup"[^>]*aria-label="Card style"/
    )
  })

  test('the preview format picks between the iframe and the card', () => {
    expect(PREVIEW_FORMATS.map(format => format.value)).toEqual([
      'iframe',
      'card'
    ])
    expect(previewFormatOf(false)).toBe('iframe')
    expect(previewFormatOf(true)).toBe('card')
    expect(useCardFromFormat('card')).toBe(true)
    expect(useCardFromFormat('iframe')).toBe(false)
  })

  test('theme segments cover every theme option', () => {
    expect(THEME_SEGMENTS.map(segment => segment.value)).toEqual(
      THEME_OPTIONS.map(option => option.id)
    )
  })

  test('card settings tabs cover every editor tab', () => {
    expect(EDITOR_TAB_OPTIONS.map(option => option.value)).toEqual([
      'layout',
      'frame',
      'fonts',
      'colors'
    ])
    expect(editorTabId('layout')).not.toBe(editorTabId('colors'))
    expect(EDITOR_PANEL_ID).not.toContain(' ')
  })
})
