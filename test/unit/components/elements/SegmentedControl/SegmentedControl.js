import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { afterEach, describe, expect, test, vi } from 'vitest'
import themeSpec from '../../../../../src/theme'
import {
  SegmentedControl,
  SegmentedTabs,
  handleSegmentKeyDown,
  nextSegmentIndex,
  revealActiveTab
} from '../../../../../src/components/elements/SegmentedControl/SegmentedControl'
import { renderMarkup } from '../../../../utils/render-markup'

const cssOf = element => {
  const sheet = new ServerStyleSheet()
  try {
    renderToStaticMarkup(
      sheet.collectStyles(
        <ThemeProvider theme={themeSpec}>{element}</ThemeProvider>
      )
    )
    return sheet.getStyleTags()
  } finally {
    sheet.seal()
  }
}

describe('SegmentedControl', () => {
  test('keyboard focus stays visible when forced colors hide the shadow', () => {
    const css = cssOf(
      <SegmentedControl
        name='Format'
        value='png'
        onChange={() => {}}
        options={[
          { value: 'png', label: 'PNG' },
          { value: 'jpeg', label: 'JPEG' }
        ]}
      />
    )
    expect(css).toMatch(
      /@media \(forced-colors: active\)\{[^}]*:focus-visible\{[^}]*outline:2px solid CanvasText/
    )
  })
})

const OPTIONS = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'webp', label: 'WebP' }
]

const buttonsOf = html =>
  [...html.matchAll(/<button\b[^>]*>[^<]*/g)].map(([tag]) => tag)

const keyEvent = key => {
  const focused = []
  const buttons = OPTIONS.map((_, index) => ({
    focus: () => focused.push(index)
  }))
  return {
    event: {
      key,
      prevented: false,
      preventDefault () {
        this.prevented = true
      },
      currentTarget: { querySelectorAll: () => buttons }
    },
    focused
  }
}

describe('nextSegmentIndex', () => {
  test.each([
    ['ArrowRight', 0, 1],
    ['ArrowDown', 0, 1],
    ['ArrowRight', 2, 0],
    ['ArrowLeft', 0, 2],
    ['ArrowUp', 1, 0],
    ['Home', 2, 0],
    ['End', 0, 2],
    ['Enter', 1, null],
    ['Tab', 1, null]
  ])('%s from %i goes to %s', (key, index, expected) => {
    expect(nextSegmentIndex(key, index, OPTIONS.length)).toBe(expected)
  })

  test.each(['ArrowRight', 'ArrowLeft', 'Home', 'End'])(
    '%s with no options goes nowhere',
    key => {
      expect(nextSegmentIndex(key, 0, 0)).toBe(null)
    }
  )
})

describe('handleSegmentKeyDown', () => {
  test('selects the next option and moves focus onto it', () => {
    const selected = []
    const { event, focused } = keyEvent('ArrowRight')
    handleSegmentKeyDown({
      event,
      options: OPTIONS,
      value: 'jpeg',
      onChange: value => selected.push(value)
    })
    expect(selected).toEqual(['webp'])
    expect(focused).toEqual([2])
    expect(event.prevented).toBe(true)
  })

  test('leaves other keys to the browser', () => {
    const selected = []
    const { event, focused } = keyEvent('Tab')
    handleSegmentKeyDown({
      event,
      options: OPTIONS,
      value: 'jpeg',
      onChange: value => selected.push(value)
    })
    expect(selected).toEqual([])
    expect(focused).toEqual([])
    expect(event.prevented).toBe(false)
  })
})

describe('SegmentedControl markup', () => {
  test('is a labelled radio group with one focusable checked option', () => {
    const html = renderMarkup(
      <SegmentedControl
        name='Format'
        value='jpeg'
        onChange={() => {}}
        options={OPTIONS}
      />
    )
    expect(html).toMatch(/role="radiogroup"[^>]*aria-label="Format"/)
    const buttons = buttonsOf(html)
    expect(buttons).toHaveLength(OPTIONS.length)
    OPTIONS.forEach(({ value, label }, index) => {
      const isActive = value === 'jpeg'
      expect(buttons[index]).toContain('role="radio"')
      expect(buttons[index]).toContain(`aria-checked="${isActive}"`)
      expect(buttons[index]).toContain(`tabindex="${isActive ? 0 : -1}"`)
      expect(buttons[index].endsWith(label)).toBe(true)
    })
  })
})

describe('SegmentedTabs markup', () => {
  test('is a labelled tablist wiring each tab to its panel', () => {
    const html = renderMarkup(
      <SegmentedTabs
        label='Plans'
        value='jpeg'
        onChange={() => {}}
        options={OPTIONS}
        tabId={value => `tab-${value}`}
        panelId={value => `panel-${value}`}
      />
    )
    expect(html).toMatch(/role="tablist"[^>]*aria-label="Plans"/)
    const buttons = buttonsOf(html)
    expect(buttons).toHaveLength(OPTIONS.length)
    OPTIONS.forEach(({ value }, index) => {
      const isActive = value === 'jpeg'
      expect(buttons[index]).toContain(`id="tab-${value}"`)
      expect(buttons[index]).toContain('role="tab"')
      expect(buttons[index]).toContain(`aria-controls="panel-${value}"`)
      expect(buttons[index]).toContain(`aria-selected="${isActive}"`)
      expect(buttons[index]).toContain(`tabindex="${isActive ? 0 : -1}"`)
    })
  })
})

describe('no option matches the value', () => {
  test.each([
    [
      'SegmentedControl',
      props => <SegmentedControl name='Format' {...props} />
    ],
    ['SegmentedTabs', props => <SegmentedTabs label='Format' {...props} />]
  ])('%s keeps the first option reachable by Tab', (_, render) => {
    const html = renderMarkup(
      render({ value: 'gif', onChange: () => {}, options: OPTIONS })
    )
    const stops = buttonsOf(html).map(tag => tag.includes('tabindex="0"'))
    expect(stops).toEqual([true, false, false])
  })

  test('arrow keys start from the first option', () => {
    const selected = []
    const { event } = keyEvent('ArrowLeft')
    handleSegmentKeyDown({
      event,
      options: OPTIONS,
      value: 'gif',
      onChange: value => selected.push(value)
    })
    expect(selected).toEqual(['webp'])
  })
})

const stripOf = ({ scrollWidth, clientWidth, tab }) => {
  const scrolls = []
  return {
    scrolls,
    strip: {
      scrollWidth,
      clientWidth,
      querySelector: () => tab,
      scrollTo: options => scrolls.push(options)
    }
  }
}

describe('revealActiveTab', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('jumps without smooth scrolling under reduced motion', () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) })
    const { strip, scrolls } = stripOf({
      scrollWidth: 600,
      clientWidth: 300,
      tab: { offsetLeft: 400, offsetWidth: 100 }
    })
    revealActiveTab(strip)
    expect(scrolls).toEqual([{ left: 300, behavior: 'auto' }])
  })

  test('centers the selected tab in an overflowing strip', () => {
    const { strip, scrolls } = stripOf({
      scrollWidth: 600,
      clientWidth: 300,
      tab: { offsetLeft: 400, offsetWidth: 100 }
    })
    revealActiveTab(strip)
    expect(scrolls).toEqual([{ left: 300, behavior: 'smooth' }])
  })

  test.each([
    ['the strip fits', { scrollWidth: 300, clientWidth: 300 }],
    ['no tab is selected', { scrollWidth: 600, clientWidth: 300, tab: null }]
  ])('does not scroll when %s', (_, shape) => {
    const { strip, scrolls } = stripOf({
      tab: { offsetLeft: 400, offsetWidth: 100 },
      ...shape
    })
    revealActiveTab(strip)
    expect(scrolls).toEqual([])
  })

  test('does nothing before the strip mounts', () => {
    expect(() => revealActiveTab(null)).not.toThrow()
  })
})
