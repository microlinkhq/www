import { describe, expect, test } from 'vitest'

import {
  EDITOR_PANEL_ID,
  PREVIEW_FORMATS,
  cardVariantOptions,
  editorTabId
} from '../../../../../src/components/pages/embed-url/EmbedTool'
import { CARD_VARIANTS } from '../../../../../src/helpers/link-card'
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
  })

  test('the preview format picks between the iframe and the card', () => {
    expect(PREVIEW_FORMATS.map(format => format.value)).toEqual([
      'iframe',
      'card'
    ])
  })

  test('card settings tabs get their own ids', () => {
    expect(editorTabId('layout')).not.toBe(editorTabId('colors'))
    expect(EDITOR_PANEL_ID).not.toContain(' ')
  })
})
