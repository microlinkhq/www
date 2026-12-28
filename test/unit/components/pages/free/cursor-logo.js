import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { AgentNames } from '../../../../../src/components/pages/api/agent-names'
import { Hero as DesignMdHero } from '../../../../../src/components/pages/design-md/hero'
import { AgentLogos } from '../../../../../src/components/pages/integrations/agent-logos'
import { CURSOR_LOGO } from '../../../../../src/helpers/agent-clients'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

const sources = html =>
  [...html.matchAll(/src="([^"]*)"/g)].map(([, src]) => src)

const expectHostedCursor = images => {
  expect(images).toContain(CURSOR_LOGO)
  expect(images.filter(src => src.includes('cursor.com'))).toEqual([])
  expect(images.some(src => src.includes('unavatar.io/domain/claude.ai'))).toBe(
    true
  )
}

afterEach(() => vi.unstubAllGlobals())

describe('the Cursor icon is hosted here', () => {
  test('beside agent names', () => {
    expectHostedCursor(sources(renderMarkup(<AgentNames />)))
  })

  test('in the stacked agent logos', async () => {
    const dom = await mountInFakeDom(<AgentLogos />)
    expectHostedCursor(
      dom.all(node => node.nodeName === 'IMG').map(node => node.attributes.src)
    )
  })

  test('in the DESIGN.md hero', () => {
    expectHostedCursor(sources(renderMarkup(<DesignMdHero />)))
  })
})
