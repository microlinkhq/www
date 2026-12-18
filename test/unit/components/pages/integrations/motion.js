import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import styled, { ServerStyleSheet } from 'styled-components'
import { describe, expect, test } from 'vitest'

import { liftFor } from '../../../../../src/components/pages/integrations/agent-logos'
import { riseInOnScroll } from '../../../../../src/helpers/rise-in'

describe('integrations motion', () => {
  test('the hovered logo rises most and its neighbours less', () => {
    expect(liftFor(2, 2)).toEqual({ shift: -4, scale: 1.05 })
    expect(liftFor(3, 2).shift).toBeCloseTo(-1.8)
    expect(liftFor(1, 2).shift).toBeCloseTo(-1.8)
    expect(liftFor(3, 2).scale).toBe(1)
    expect(liftFor(0, null)).toEqual({ shift: 0, scale: 1 })
  })

  test('scroll reveal hides nothing without support or with reduced motion', () => {
    const Probe = styled.div`
      ${riseInOnScroll}
    `
    const sheet = new ServerStyleSheet()
    renderToStaticMarkup(sheet.collectStyles(<Probe />))
    const rules = sheet.getStyleTags()
    sheet.seal()
    const declarations = rules.replace(
      /@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*\s*\}/g,
      ''
    )
    const guard = declarations.indexOf('@supports (animation-timeline:')
    expect(guard).toBeGreaterThan(-1)
    expect(declarations.slice(guard)).toMatch(
      /prefers-reduced-motion:\s*no-preference/
    )
    expect(declarations.slice(0, guard)).not.toMatch(/animation|opacity/)
  })
})
