import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import styled, { ServerStyleSheet } from 'styled-components'
import { describe, expect, test } from 'vitest'

import {
  AgentLogos,
  easeFor,
  liftFor
} from '../../../../../src/components/pages/integrations/agent-logos'
import { riseInOnScroll } from '../../../../../src/helpers/rise-in'
import { renderMarkup } from '../../../../utils/render-markup'

const cssOf = element => {
  const sheet = new ServerStyleSheet()
  renderMarkup(sheet.collectStyles(element))
  const css = sheet.getStyleTags()
  sheet.seal()
  return css
}

describe('integrations motion', () => {
  test('the hovered logo rises most and its neighbours less', () => {
    expect(liftFor(2, 2)).toEqual({ shift: -4, scale: 1.05 })
    expect(liftFor(3, 2).shift).toBeCloseTo(-1.8)
    expect(liftFor(1, 2).shift).toBeCloseTo(-1.8)
    expect(liftFor(3, 2).scale).toBe(1)
    expect(liftFor(0, null)).toEqual({ shift: 0, scale: 1 })
  })

  test('a resting stack eases back with overshoot, and a hovered logo eases up', () => {
    expect(easeFor(null)).toBe('cubic-bezier(0.34, 3.85, 0.64, 1)')
    expect(easeFor(0)).toBe('cubic-bezier(0.22, 1, 0.36, 1)')
  })

  test('reduced motion drops the logo lift', () => {
    const block = cssOf(<AgentLogos />).match(
      /@media \(prefers-reduced-motion:\s*reduce\)\{([^}]*)\}/
    )
    expect(block[1]).toMatch(/transform:\s*none/)
    expect(block[1]).toMatch(/transition:\s*none/)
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
