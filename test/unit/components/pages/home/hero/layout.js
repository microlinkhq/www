import { readFileSync } from 'fs'
import { createRequire } from 'module'
import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import Hero from '../../../../../../src/components/pages/home/hero/index?css-prop'
import { INITIAL_REQ } from '../../../../../../src/components/pages/home/hero/requests'
import { ResultPanel } from '../../../../../../src/components/pages/home/hero/result-panel'
import { PANEL_HEIGHT } from '../../../../../../src/components/pages/home/output'
import {
  DOCK_CLEARANCE,
  TOOLBAR_HEIGHT
} from '../../../../../../src/components/patterns/BrowserToolbar/chrome'
import { colors, timings } from '../../../../../../src/theme'
import { ancestorsOf, styledTree } from '../../../../../utils/styled-tree'

vi.mock('components/pages/home/overlay', () =>
  import('components/pages/home/overlay?css-prop')
)
vi.mock('components/pages/home/hero/composer', () =>
  import('components/pages/home/hero/composer?css-prop')
)
vi.mock('components/pages/home/hero/result-panel', () =>
  import('components/pages/home/hero/result-panel?css-prop')
)

const PROMPT_CSS = readFileSync(
  createRequire(import.meta.url).resolve('@microlink/prompt/style.css'),
  'utf8'
)
const PHONE = 'max-width'
const REDUCED_MOTION = 'prefers-reduced-motion'
const DECLARES_OVERFLOW = /(^|;)overflow(-[xy])?:/

const hero = styledTree(<Hero />)
const roleIs = role => node => node.attributes.role === role
const named = name => node => node.nodeName === name
const editor = hero.byLabel('Tell Microlink what to do')
const picker = hero.find(node =>
  node.attributes['aria-label']?.endsWith('Change product')
)
const run = hero.byLabel('Run')
const back = hero.byLabel('Go back')
const actions = hero.byLabel('Result actions')
const output = hero.find(roleIs('tabpanel'))
const tabs = hero.find(roleIs('tablist'))
const toolbar = actions.parentNode

const inOrder = nodes => {
  const positions = nodes.map(hero.indexOf)
  expect(positions).not.toContain(-1)
  expect(positions).toEqual([...positions].sort((a, b) => a - b))
}

describe('the hero opens on its message', () => {
  test('the headline names agents and comes before any other text', () => {
    const headline = hero.find(named('H1'))
    expect(headline.textContent).toBe('Let agents use the web')
    const firstText = hero.all(node => node.nodeType === 3)[0]
    expect(ancestorsOf(firstText)).toContain(headline)
  })

  test('the headline stays on one line, and shrinks on narrow phones', () => {
    const headline = hero.find(named('H1'))
    expect(headline.childNodes.map(node => node.nodeName)).not.toContain('BR')
    expect(hero.styleOf(headline)).toContain('white-space:nowrap')
    expect(hero.mediaStyleOf(headline, PHONE)).toMatch(/font-size:\d+px/)
  })

  test('the glint sweeps forever, and reduced motion removes it', () => {
    const glint = hero.find(named('H1')).childNodes.at(-1)
    expect(glint.textContent).toBe('use the web')
    expect(hero.styleOf(glint)).toMatch(/animation:\w+ [^;]*infinite/)
    expect(hero.styleOf(glint)).toContain('background-clip:text')
    expect(hero.mediaStyleOf(glint, REDUCED_MOTION)).toContain('animation:none')
  })

  test('sign-up is the one link of the actions, and the connect menu opens beside it', () => {
    const signup = hero.find(node => node.textContent === 'Start for free')
    const links = signup.parentNode.childNodes.filter(named('A'))
    expect(links).toEqual([signup])
    expect(signup.attributes.href).toContain('cta=home:hero')
    expect(signup.parentNode.textContent).toContain('Connect Microlink')
  })
})

describe('the caption', () => {
  const caption = hero
    .find(named('H1'))
    .parentNode.childNodes.map(node => node.textContent)
    .find(text => text.startsWith('The web scraping API'))

  test('leads with the keyword the page title targets', () => {
    expect(caption).toMatch(/^The web scraping API built for AI agents\. /)
  })

  test('names the outputs, not JSON, which only carries them', () => {
    for (const format of ['HTML', 'markdown', 'screenshots', 'PDFs']) {
      expect(caption).toContain(format)
    }
    expect(caption).not.toContain('JSON')
  })
})

test('the agent prompt is one of the result tabs', () => {
  expect(tabs.childNodes.map(node => node.textContent)).toContain('Prompt')
  expect(output.textContent).toContain('Saved markdown')
})

describe('the demo is one browser window', () => {
  test.each([
    ['at rest', () => hero.styleOf(picker)],
    ['on hover', () => hero.mediaStyleOf(picker, 'hover', ':hover')],
    ['while open', () => hero.styleOf(picker, "[aria-expanded='true']")]
  ])('the picker keeps the color it inherits %s', (_, styleOfPicker) => {
    expect(styleOfPicker()).toContain('color:inherit;')
    expect(styleOfPicker()).not.toMatch(/(^|;)color:#/)
  })

  test('the picker, the prompt and the run button share one address field', () => {
    expect(picker.parentNode.parentNode).toBe(editor.parentNode)
    expect(run.parentNode).toBe(editor.parentNode)
    inOrder([picker, editor, run])
    expect(run.textContent).toBe('')
  })

  test('the toolbar has back and forward, the address and the actions, then the output, then the tabs', () => {
    expect(ancestorsOf(back)).toContain(toolbar)
    expect(ancestorsOf(editor)).toContain(toolbar)
    inOrder([back, picker, actions, output, tabs])
    expect(ancestorsOf(output)).not.toContain(toolbar)
  })

  test('back and forward show from tablet up', () => {
    const slot = back.parentNode.parentNode
    expect(hero.styleOf(slot)).toMatch(/display:none;?[^:]*$/)
    expect(hero.mediaStyleOf(slot, 'min-width')).toContain('display:flex')
  })

  test('only the output is clipped, so the product menu can leave the window', () => {
    const aboveMenu = ancestorsOf(picker)
    expect(
      aboveMenu.filter(node =>
        DECLARES_OVERFLOW.test(hero.mediaStyleOf(node, ''))
      )
    ).toEqual([])
    expect(hero.styleOf(output.parentNode)).toContain('overflow:hidden')
    expect(hero.styleOf(picker.parentNode)).toContain('position:relative')
  })

  test('the top bar and the tabs float, frosted, over the output', () => {
    const dock = tabs.parentNode.parentNode
    expect(hero.styleOf(toolbar)).toMatch(/position:absolute;top:0/)
    expect(hero.styleOf(toolbar)).toContain(`height:${TOOLBAR_HEIGHT}`)
    expect(hero.styleOf(dock)).toContain('position:absolute')
    for (const edge of ['right', 'bottom']) {
      expect(hero.styleOf(dock)).toMatch(new RegExp(`${edge}:\\d+px`))
    }
    for (const bar of [toolbar, dock]) {
      expect(hero.styleOf(bar)).toMatch(/backdrop-filter:[^;]*blur\(/)
    }
  })

  test('the output keeps clear of both bars, at a fixed height', () => {
    const content = hero.styleOf(output, '>*')
    expect(content).toMatch(
      new RegExp(`padding-top:calc\\(${TOOLBAR_HEIGHT} \\+ \\d+px\\)`)
    )
    expect(content).toContain(`padding-bottom:${DOCK_CLEARANCE}`)
    const height = `calc(${PANEL_HEIGHT} + ${TOOLBAR_HEIGHT})`
    expect(content).toContain(`max-height:${height}`)
    expect(hero.mediaStyleOf(output, 'min-width')).toContain(
      `min-height:${height}`
    )
    expect(hero.styleOf(output)).toContain('display:flow-root')
  })

  test('an embedded viewer fills the space between the bars', () => {
    const viewer = hero.styleOf(output, '>iframe')
    expect(viewer).toContain('padding:0')
    expect(viewer).toContain(`margin-top:${TOOLBAR_HEIGHT}`)
    expect(viewer).toContain(`height:calc(${PANEL_HEIGHT} - ${DOCK_CLEARANCE})`)
  })
})

describe('the veil over a result that is about to change', () => {
  const veilOf = stale => {
    const panel = styledTree(
      <ResultPanel
        tab='output'
        setTab={() => {}}
        req={INITIAL_REQ}
        stale={stale}
      />
    )
    return panel.styleOf(panel.find(node => 'data-stale' in node.attributes))
  }

  test('blurs the result while it is stale, and is invisible otherwise', () => {
    expect(veilOf(true)).toContain('opacity:1')
    expect(veilOf(true)).toMatch(/backdrop-filter:blur\(\d+px\)/)
    expect(veilOf(false)).toContain('opacity:0')
  })

  test('fades, and never blocks a click', () => {
    expect(veilOf(true)).toContain('transition:opacity')
    expect(veilOf(true)).toContain('pointer-events:none')
  })
})

describe('the prompt inside the address field', () => {
  const field = editor.parentNode

  test('the URL is one locked chip in an editable field', () => {
    expect(editor.attributes.contenteditable).toBe('true')
    const chip = hero.find(node => 'data-prompt-url' in node.attributes)
    expect(chip.attributes.contenteditable).toBe('false')
    expect(chip.textContent).toBe('react.dev/learn')
  })

  test('focus shows on the field', () => {
    expect(hero.styleOf(field, ":has([contenteditable='true']:focus)")).toMatch(
      /border-color:.*box-shadow:/
    )
  })

  test('the action pill and the URL chip keep the look of the site', () => {
    expect(hero.styleOf(field, ' [data-prompt-action]')).toContain(
      'padding-top:3px'
    )
    expect(hero.styleOf(field, ' [data-prompt-url]')).toContain(
      `transition-timing-function:${timings.short}`
    )
  })

  test('every prompt color the package reads comes from the theme', () => {
    const read = new Set(PROMPT_CSS.match(/--prompt-(?!url)[a-z-]+/g))
    const themed = {
      '--prompt-action-border': colors.indigo2,
      '--prompt-action-background': colors.indigo0,
      '--prompt-action-color': colors.indigo8,
      '--prompt-placeholder': colors.gray4,
      '--prompt-caret': colors.secondary
    }
    expect([...read].sort()).toEqual(Object.keys(themed).sort())
    for (const [name, color] of Object.entries(themed)) {
      expect(editor.attributes.style).toContain(`${name}:${color}`)
    }
    expect(editor.attributes['aria-placeholder']).toBe(
      'Tell Microlink what to do…'
    )
  })
})
