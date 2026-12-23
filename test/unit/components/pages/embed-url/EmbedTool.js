import { describe, expect, test, vi } from 'vitest'

import React from 'react'

import {
  CARD_STYLE_SCROLLABLE,
  CardStyleControl,
  cardVariantOptions
} from '../../../../../src/components/pages/embed-url/tool/card-style'
import { THEME_SEGMENTS } from '../../../../../src/components/pages/embed-url/tool/colors-tab'
import {
  EDITOR_PANEL_ID,
  EDITOR_TAB_OPTIONS,
  editorTabId
} from '../../../../../src/components/pages/embed-url/tool/config-editor'
import { FrameTab } from '../../../../../src/components/pages/embed-url/tool/frame-tab'
import {
  PREVIEW_FORMATS,
  previewFormatOf,
  useCardFromFormat
} from '../../../../../src/components/pages/embed-url/tool/result-area'
import {
  CARD_VARIANTS,
  DEFAULT_CONFIG,
  THEME_OPTIONS
} from '../../../../../src/helpers/link-card'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'
import { renderStyles, rulesOf } from '../../../../utils/render-styles'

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
      renderMarkup(<CardStyleControl variant={active.id} onChange={() => {}} />)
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

  test('the frame presets set the border and radius they show', async () => {
    const set = vi.fn()
    const dom = await mountInFakeDom(
      <FrameTab
        config={{ ...DEFAULT_CONFIG, border: 1, radius: 8 }}
        set={set}
        setHoverTarget={() => {}}
      />
    )
    const radiosIn = name =>
      dom
        .byLabel(name)
        .childNodes.filter(node => node.attributes.role === 'radio')
    const checked = radios =>
      radios
        .filter(node => node.attributes['aria-checked'] === 'true')
        .map(node => node.textContent)
    const border = radiosIn('Border presets, pixels')
    const radius = radiosIn('Radius presets, pixels')

    expect(border.map(node => node.textContent)).toEqual(['0', '1', '2', '4'])
    expect(radius.map(node => node.textContent)).toEqual([
      '0',
      '4',
      '8',
      '16',
      '24'
    ])
    expect(checked(border)).toEqual(['1'])
    expect(checked(radius)).toEqual(['8'])

    await dom.click(border[2])
    await dom.click(radius[3])
    expect(set.mock.calls).toEqual([
      ['border', 2],
      ['radius', 16]
    ])
    await dom.unmount()
    vi.unstubAllGlobals()
  })

  test('the frame presets wrap on a narrow row', () => {
    const styles = renderStyles(
      <FrameTab
        config={DEFAULT_CONFIG}
        set={() => {}}
        setHoverTarget={() => {}}
      />
    )
    for (const name of ['Border presets, pixels', 'Radius presets, pixels']) {
      expect(rulesOf(styles, `aria-label="${name}"`), name).toContain(
        'flex-wrap:wrap'
      )
    }
    expect(rulesOf(styles, 'role="radio"')).toContain('white-space:nowrap')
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
