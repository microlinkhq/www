import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { canTilt } from '../../../../../src/components/pages/agents/example-card'
import { examplesCss } from '../../../../../src/components/pages/agents/examples-css'
import {
  EXAMPLES,
  TOOLS
} from '../../../../../src/components/pages/agents/examples-data'
import { Examples } from '../../../../../src/components/pages/agents/examples'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/elements/Codecopy', () => ({ default: () => null }))
vi.mock('components/elements/Input/InputIcon', () => ({ default: () => null }))

const promptsIn = markup => {
  const text = markup.replace(/&#x27;/g, "'")
  return EXAMPLES.filter(example => text.includes(`“${example.prompt}”`)).map(
    example => example.prompt
  )
}

const promptsOf = predicate =>
  EXAMPLES.filter(predicate).map(example => example.prompt)

const pill = (dom, tool) =>
  dom.all(node => node.nodeName === 'BUTTON' && node.textContent === tool)[0]

const pressedTools = dom =>
  dom
    .all(node => node.attributes['aria-pressed'] === 'true')
    .map(node => node.textContent)

describe('agents examples', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('all tools show every example but the hidden ones', () => {
    expect(promptsIn(renderMarkup(<Examples />))).toEqual(
      promptsOf(example => !example.hidden)
    )
  })

  test('a tool pill filters to that tool, hidden examples included, and toggles back', async () => {
    const dom = await mountInFakeDom(<Examples />)
    expect(pressedTools(dom)).toEqual([])

    await dom.click(pill(dom, 'screenshot'))
    expect(pressedTools(dom)).toEqual(['screenshot'])
    expect(promptsIn(dom.text())).toEqual(
      promptsOf(example => example.tool === 'screenshot')
    )
    expect(
      EXAMPLES.some(example => example.tool === 'screenshot' && example.hidden)
    ).toBe(true)

    await dom.click(pill(dom, 'pdf'))
    expect(pressedTools(dom)).toEqual(['pdf'])

    await dom.click(pill(dom, 'pdf'))
    expect(pressedTools(dom)).toEqual([])
    expect(promptsIn(dom.text())).toEqual(promptsOf(example => !example.hidden))
  })

  test('every tool has a pill and every wide example has a grid rule', () => {
    const markup = renderMarkup(<Examples />)
    TOOLS.forEach(({ tool }) =>
      expect(markup, tool).toContain('aria-pressed="false"')
    )
    const spans = [...new Set(EXAMPLES.flatMap(example => example.span ?? []))]
    spans.forEach(span => {
      expect(markup).toContain(`data-span="${span}"`)
      expect(examplesCss).toMatch(
        new RegExp(
          `\\.ex-tilt\\[data-span='${span}'\\] \\{\\s*grid-column: span ${span};`
        )
      )
    })
  })

  test('the copy button shows on keyboard focus and on touch, not only on hover', () => {
    expect(examplesCss).toMatch(
      /\.ex-card:focus-within \.ex-copy \{\s*opacity: 1;/
    )
    expect(examplesCss).toMatch(
      /@media \(hover: none\) \{\s*\.ex-copy \{\s*opacity: 1;/
    )
  })

  test.each([
    ['mouse', false, true],
    [undefined, false, true],
    ['touch', false, false],
    ['pen', false, false],
    ['mouse', true, false]
  ])(
    'a %s pointer with reduced motion %s tilts: %s',
    (pointerType, reduced, tilts) => {
      vi.stubGlobal('window', {
        matchMedia: query => ({
          matches: reduced && query === '(prefers-reduced-motion: reduce)'
        })
      })
      expect(canTilt({ pointerType })).toBe(tilts)
    }
  )
})
