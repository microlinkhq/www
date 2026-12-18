import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import {
  ExampleCard,
  canTilt
} from '../../../../../src/components/pages/integrations/example-card'
import { examplesCss } from '../../../../../src/components/pages/integrations/examples-css'
import {
  EXAMPLES,
  TOOLS
} from '../../../../../src/components/pages/integrations/examples-data'
import { Examples } from '../../../../../src/components/pages/integrations/examples'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'
import { renderStyles } from '../../../../utils/render-styles'

vi.mock('components/elements/Codecopy', () => ({ default: () => null }))
vi.mock('components/elements/Input/InputIcon', () => ({ default: () => null }))

const NO_MOTION = { window: { matchMedia: () => ({ matches: false }) } }

const promptsIn = markup => {
  const text = markup.replace(/&#x27;/g, "'")
  return EXAMPLES.filter(example => text.includes(`“${example.prompt}”`)).map(
    example => example.prompt
  )
}

const promptsOf = predicate =>
  EXAMPLES.filter(predicate).map(example => example.prompt)

const option = (dom, label) =>
  dom.all(
    node => node.attributes.role === 'radio' && node.textContent === label
  )[0]

const checkedOptions = dom =>
  dom
    .all(node => node.attributes['aria-checked'] === 'true')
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

  test('the tool filter is a labelled radio group that starts on All', () => {
    expect(renderMarkup(<Examples />)).toMatch(
      /role="radiogroup"[^>]*aria-label="Filter examples by tool"|aria-label="Filter examples by tool"[^>]*role="radiogroup"/
    )
  })

  test('the tool filter wraps so every tool is on screen', () => {
    const { html, css } = renderStyles(<Examples />)
    const rulesOf = role => {
      const [element] = html.match(new RegExp(`<\\w+[^>]*role="${role}"[^>]*>`))
      const [, classNames] = element.match(/class="([^"]*)"/)
      return classNames
        .split(' ')
        .map(name => css.match(new RegExp(`\\.${name}\\{[^}]*\\}`))?.[0])
        .join('')
    }

    expect(rulesOf('radiogroup')).toContain('flex-wrap:wrap')
    expect(rulesOf('radio')).toContain('white-space:nowrap')
  })

  test('a tool filters to that tool, hidden examples included, and All goes back', async () => {
    const dom = await mountInFakeDom(<Examples />, NO_MOTION)
    expect(checkedOptions(dom)).toEqual(['All'])

    await dom.click(option(dom, 'screenshot'))
    expect(checkedOptions(dom)).toEqual(['screenshot'])
    expect(promptsIn(dom.text())).toEqual(
      promptsOf(example => example.tool === 'screenshot')
    )
    expect(
      EXAMPLES.some(example => example.tool === 'screenshot' && example.hidden)
    ).toBe(true)

    await dom.click(option(dom, 'pdf'))
    expect(checkedOptions(dom)).toEqual(['pdf'])

    await dom.click(option(dom, 'All'))
    expect(checkedOptions(dom)).toEqual(['All'])
    expect(promptsIn(dom.text())).toEqual(promptsOf(example => !example.hidden))
  })

  test('no example, hidden ones included, contradicts the page', () => {
    EXAMPLES.forEach(({ prompt, result }) => {
      expect(result, prompt).not.toMatch(/API key/)
      expect(result, prompt).not.toMatch(/(?<!about )80 ?%/i)
      expect(result, prompt).not.toMatch(/rate limit/i)
    })
  })

  test('every example names a tool that has a filter option', () => {
    const tools = TOOLS.map(({ tool }) => tool)
    EXAMPLES.forEach(({ prompt, tool }) =>
      expect(tools, prompt).toContain(tool)
    )
  })

  test('every tool has its own unchecked option and every wide example has a grid rule', async () => {
    const dom = await mountInFakeDom(<Examples />, NO_MOTION)
    TOOLS.forEach(({ tool }) =>
      expect(option(dom, tool)?.attributes['aria-checked'], tool).toBe('false')
    )
    const markup = renderMarkup(<Examples />)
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

  test('the open-in links meet the 24px hit target', () => {
    expect(examplesCss).toMatch(
      /\.ex-open \{[^}]*min-width: 24px;[^}]*min-height: 24px;/
    )
  })

  test('only a mouse pointer tilts a card', async () => {
    const dom = await mountInFakeDom(
      <ExampleCard example={EXAMPLES[0]} delay={0} />,
      { window: { matchMedia: () => ({ matches: false }) } }
    )
    const [wrap] = dom.all(node => node.attributes.class?.includes('ex-tilt'))
    const added = []
    wrap.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: 100,
      height: 100
    })
    wrap.classList = { add: name => added.push(name), remove () {} }
    dom.all(node => node.attributes.class?.includes('ex-card'))[0].classList = {
      add: name => added.push(name),
      remove () {}
    }
    const move = pointerType =>
      dom.props(wrap).onPointerMove({ pointerType, clientX: 50, clientY: 50 })

    move('touch')
    expect(added).toEqual([])
    move('mouse')
    expect(added).toEqual(['is-hover', 'is-tilting'])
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
