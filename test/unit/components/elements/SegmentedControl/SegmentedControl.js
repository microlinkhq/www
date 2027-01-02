import React, { act, createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { afterEach, describe, expect, test, vi } from 'vitest'
import themeSpec, { colors } from '../../../../../src/theme'
import {
  SegmentedControl,
  SegmentedLinks,
  SegmentedTabs,
  handleSegmentKeyDown,
  RADIO_MOVES,
  TAB_MOVES,
  nextSegmentIndex,
  revealAxisOf,
  CARD_TRACK_INLINE_SPACE,
  revealSelectedSegment,
  useRevealSelected,
  useStripRef
} from '../../../../../src/components/elements/SegmentedControl/SegmentedControl'
import { renderMarkup } from '../../../../utils/render-markup'
import { createHeadlessRoot } from '../../../../utils/headless-root'

const trackEvent = vi.hoisted(() => vi.fn())

vi.mock('helpers/gtag', () => ({ trackEvent }))

describe('SegmentedLinks', () => {
  test('only the link of the open page gets the selected look', () => {
    const strip = SegmentedLinks({
      options: [
        { label: 'Single', href: '/tools/website-to-pdf' },
        { label: 'Bulk', href: '/tools/website-to-pdf/bulk' }
      ],
      value: '/tools/website-to-pdf/bulk'
    })
    expect(strip.props.children.map(link => link.props.$active)).toEqual([
      false,
      true
    ])
  })

  test('a click on a link sends its page and where it was', () => {
    const strip = SegmentedLinks({
      options: [{ label: 'Bulk', href: '/tools/website-to-pdf/bulk' }],
      value: '/tools/website-to-pdf',
      eventLocation: 'Tool Variants'
    })
    const [link] = strip.props.children
    link.type.render(link.props, null).props.onClick({})
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('ui click', {
      name: '/tools/website-to-pdf/bulk',
      location: 'Tool Variants'
    })
  })
})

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
    expect(nextSegmentIndex(RADIO_MOVES, key, index, OPTIONS.length)).toBe(
      expected
    )
  })

  test.each([
    ['ArrowRight', 1, 2],
    ['ArrowLeft', 1, 0],
    ['Home', 2, 0],
    ['End', 0, 2],
    ['ArrowDown', 1, null],
    ['ArrowUp', 1, null]
  ])(
    'a horizontal tab strip moves on %s from %i to %s',
    (key, index, expected) => {
      expect(nextSegmentIndex(TAB_MOVES, key, index, OPTIONS.length)).toBe(
        expected
      )
    }
  )

  test.each(['ArrowRight', 'ArrowLeft', 'Home', 'End'])(
    '%s with no options goes nowhere',
    key => {
      expect(nextSegmentIndex(RADIO_MOVES, key, 0, 0)).toBe(null)
    }
  )
})

describe('handleSegmentKeyDown', () => {
  test('selects the next option and moves focus onto it', () => {
    const selected = []
    const { event, focused } = keyEvent('ArrowRight')
    handleSegmentKeyDown({
      event,
      moves: RADIO_MOVES,
      options: OPTIONS,
      value: 'jpeg',
      onChange: value => selected.push(value)
    })
    expect(selected).toEqual(['webp'])
    expect(focused).toEqual([2])
    expect(event.prevented).toBe(true)
  })

  test.each(['Home', 'ArrowLeft'])(
    '%s onto the selected option keeps focus without selecting it again',
    key => {
      const selected = []
      const { event, focused } = keyEvent(key)
      handleSegmentKeyDown({
        event,
        moves: TAB_MOVES,
        options: OPTIONS.slice(0, key === 'Home' ? 3 : 1),
        value: 'png',
        onChange: value => selected.push(value)
      })
      expect(selected).toEqual([])
      expect(focused).toEqual([0])
      expect(event.prevented).toBe(true)
    }
  )

  test('Home selects the first option when the value is not one of them', () => {
    const selected = []
    const { event } = keyEvent('Home')
    handleSegmentKeyDown({
      event,
      moves: TAB_MOVES,
      options: OPTIONS,
      value: 'gif',
      onChange: value => selected.push(value)
    })
    expect(selected).toEqual(['png'])
  })

  test('leaves other keys to the browser', () => {
    const selected = []
    const { event, focused } = keyEvent('Tab')
    handleSegmentKeyDown({
      event,
      moves: RADIO_MOVES,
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
      moves: RADIO_MOVES,
      options: OPTIONS,
      value: 'gif',
      onChange: value => selected.push(value)
    })
    expect(selected).toEqual(['webp'])
  })
})

const stripOf = ({
  scrollWidth,
  clientWidth,
  tab,
  selectedBy = 'aria-selected="true"'
}) => {
  const scrolls = []
  return {
    scrolls,
    strip: {
      scrollWidth,
      clientWidth,
      querySelector: selector =>
        selector.includes(`[${selectedBy}]`) ? tab : null,
      scrollTo: options => scrolls.push(options)
    }
  }
}

describe('revealSelectedSegment', () => {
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
    revealSelectedSegment(strip)
    expect(scrolls).toEqual([{ left: 300, behavior: 'auto' }])
  })

  test('centers the selected tab in an overflowing strip', () => {
    const { strip, scrolls } = stripOf({
      scrollWidth: 600,
      clientWidth: 300,
      tab: { offsetLeft: 400, offsetWidth: 100 }
    })
    revealSelectedSegment(strip)
    expect(scrolls).toEqual([{ left: 300, behavior: 'smooth' }])
  })

  test('centers the link of the open page', () => {
    const { strip, scrolls } = stripOf({
      scrollWidth: 600,
      clientWidth: 300,
      tab: { offsetLeft: 400, offsetWidth: 100 },
      selectedBy: 'aria-current="page"'
    })
    revealSelectedSegment(strip)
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
    revealSelectedSegment(strip)
    expect(scrolls).toEqual([])
  })

  test('centers the checked option of a scrolling radio group', () => {
    const { strip, scrolls } = stripOf({
      scrollWidth: 600,
      clientWidth: 300,
      tab: { offsetLeft: 400, offsetWidth: 100 },
      selectedBy: 'aria-checked="true"'
    })
    revealSelectedSegment(strip)
    expect(scrolls).toEqual([{ left: 300, behavior: 'smooth' }])
  })

  test('does nothing before the strip mounts', () => {
    expect(() => revealSelectedSegment(null)).not.toThrow()
  })
})

describe('scrollable SegmentedControl', () => {
  const render = scrollable =>
    cssOf(
      <SegmentedControl
        name='Code language'
        value='jpeg'
        onChange={() => {}}
        options={OPTIONS}
        scrollable={scrollable}
      />
    )

  test('scrolls sideways instead of squeezing the options', () => {
    const css = render(true)
    expect(css).toContain('overflow-x:auto')
    expect(css).toContain('flex:none')
  })

  test('stays a full width track by default', () => {
    const css = render(false)
    expect(css).not.toContain('overflow-x:auto')
    expect(css).not.toContain('flex:none')
  })

  test('is still one labelled radio group', () => {
    const html = renderMarkup(
      <SegmentedControl
        scrollable
        name='Code language'
        value='jpeg'
        onChange={() => {}}
        options={OPTIONS}
      />
    )
    expect(html).toMatch(/role="radiogroup"[^>]*aria-label="Code language"/)
    expect(
      buttonsOf(html).map(tag => tag.includes('aria-checked="true"'))
    ).toEqual([false, true, false])
  })
})

describe('useRevealSelected', () => {
  test('scrolls again each time the selection changes, and only then', async () => {
    const { strip, scrolls } = stripOf({
      scrollWidth: 600,
      clientWidth: 300,
      tab: { offsetLeft: 400, offsetWidth: 100 }
    })
    const stripRef = { current: strip }
    const Probe = ({ value }) => {
      useRevealSelected(stripRef, value)
      return null
    }
    const root = createHeadlessRoot({
      window: { matchMedia: () => ({ matches: false }) }
    })
    try {
      const render = value =>
        act(async () => root.render(createElement(Probe, { value })))
      await render('png')
      await render('png')
      await render('jpeg')
      expect(scrolls).toHaveLength(2)
    } finally {
      await act(async () => root.unmount())
      vi.unstubAllGlobals()
    }
  })
})

describe('arrow keys per orientation', () => {
  const pressOn = (Component, key) => {
    const selected = []
    const track = Component({
      options: OPTIONS,
      value: 'jpeg',
      onChange: value => selected.push(value)
    })
    track.props.onKeyDown(keyEvent(key).event)
    return selected
  }

  test.each([
    ['ArrowDown', ['webp']],
    ['ArrowUp', ['png']],
    ['ArrowRight', ['webp']]
  ])('a radio group moves on %s', (key, expected) => {
    expect(pressOn(SegmentedControl, key)).toEqual(expected)
  })

  test.each([
    ['ArrowDown', []],
    ['ArrowUp', []],
    ['ArrowRight', ['webp']]
  ])(
    'a horizontal tab strip leaves %s to the page unless it is sideways',
    (key, expected) => {
      expect(pressOn(SegmentedTabs, key)).toEqual(expected)
    }
  )
})

describe('SegmentedTabs in a narrow row', () => {
  test('its fade wrapper can shrink, so the strip scrolls instead of overflowing', () => {
    const sheet = new ServerStyleSheet()
    try {
      const html = renderToStaticMarkup(
        sheet.collectStyles(
          <ThemeProvider theme={themeSpec}>
            <SegmentedTabs
              label='Plans'
              value='jpeg'
              onChange={() => {}}
              options={OPTIONS}
            />
          </ThemeProvider>
        )
      )
      const css = sheet.getStyleTags()
      const [, wrapperClasses] = html.match(/^<div class="([^"]+)"/)
      const shrinks = wrapperClasses
        .split(' ')
        .some(name => new RegExp(`\\.${name}\\{[^}]*min-width:0`).test(css))
      expect(shrinks).toBe(true)
    } finally {
      sheet.seal()
    }
  })
})

describe('SegmentedTabs window look', () => {
  const windowTabs = () =>
    renderMarkup(
      <SegmentedTabs
        look='window'
        label='Examples'
        value='jpeg'
        onChange={() => {}}
        options={OPTIONS}
        tabId={value => `tab-${value}`}
        panelId={() => 'editor'}
      />
    )

  test('keeps the tablist wiring of the segmented look', () => {
    const html = windowTabs()
    expect(html).toMatch(/role="tablist"[^>]*aria-label="Examples"/)
    const buttons = buttonsOf(html)
    expect(buttons.map(tag => tag.match(/aria-selected="(\w+)"/)[1])).toEqual([
      'false',
      'true',
      'false'
    ])
    buttons.forEach(tag => expect(tag).toContain('aria-controls="editor"'))
  })

  test('draws joined tabs, the selected one opening into the panel', () => {
    const css = cssOf(
      <SegmentedTabs
        look='window'
        label='Examples'
        value='jpeg'
        onChange={() => {}}
        options={OPTIONS}
      />
    )
    expect(css).toContain('border-right:1px solid')
    expect(css).toMatch(/border-bottom-color:#fff(fff)?\b/i)
    expect(css).toContain('outline-offset:-2px')
  })

  test('an option icon may be an element as well as a component', () => {
    const Icon = () => <svg data-icon='component' />
    const html = renderMarkup(
      <SegmentedTabs
        look='window'
        label='Clients'
        value='a'
        onChange={() => {}}
        options={[
          { value: 'a', label: 'A', icon: <svg data-icon='element' /> },
          { value: 'b', label: 'B', icon: Icon }
        ]}
      />
    )
    expect(html).toContain('data-icon="element"')
    expect(html).toContain('data-icon="component"')
  })
})

describe('SegmentedTabs cards look', () => {
  const cards = props => (
    <SegmentedTabs
      look='cards'
      label='Examples'
      value='jpeg'
      onChange={() => {}}
      options={OPTIONS}
      tabId={value => `tab-${value}`}
      panelId={() => 'panel'}
      {...props}
    />
  )

  test('is a vertical tablist with the usual tab wiring', () => {
    const html = renderMarkup(cards())
    expect(html).toContain('role="tablist"')
    expect(html).toContain('aria-label="Examples"')
    expect(html).toContain('aria-orientation="vertical"')
    const buttons = buttonsOf(html)
    expect(buttons.map(tag => tag.match(/aria-selected="(\w+)"/)[1])).toEqual([
      'false',
      'true',
      'false'
    ])
    buttons.forEach(tag => expect(tag).toContain('aria-controls="panel"'))
  })

  test.each([
    ['ArrowDown', ['webp']],
    ['ArrowUp', ['png']],
    ['ArrowRight', ['webp']],
    ['ArrowLeft', ['png']],
    ['End', ['webp']],
    ['Home', ['png']]
  ])('moves on %s', (key, expected) => {
    const selected = []
    const strip = SegmentedTabs({
      look: 'cards',
      options: OPTIONS,
      value: 'jpeg',
      onChange: value => selected.push(value)
    })
    strip.props.onKeyDown(keyEvent(key).event)
    expect(selected).toEqual(expected)
  })

  test('hands the scrolling track to the caller', () => {
    const trackRef = { current: null }
    const strip = SegmentedTabs({
      look: 'cards',
      options: OPTIONS,
      value: 'jpeg',
      onChange: () => {},
      trackRef
    })
    expect(strip.props.trackRef).toBe(trackRef)
  })

  test('draws the selected card in the secondary color', () => {
    const html = renderMarkup(cards())
    const css = cssOf(cards())
    expect(css).toContain('overflow-y:auto')
    expect(css).toMatch(/outline:2px solid #[0-9a-f]+;outline-offset:2px/i)

    const styleBlock = tag => {
      const classNames = tag.match(/class="([^"]+)"/)[1].split(/\s+/)
      return classNames
        .map(name => css.match(new RegExp(`\\.${name}\\{[^}]*\\}`)))
        .find(Boolean)[0]
    }
    const selected = styleBlock(
      buttonsOf(html).find(tag => tag.includes('aria-selected="true"'))
    )
    const idle = styleBlock(
      buttonsOf(html).find(tag => tag.includes('aria-selected="false"'))
    )
    expect(selected).toContain(`border-color:${colors.secondary}`)
    expect(selected).toContain(`background-color:${colors.pinkest}`)
    expect(selected).toContain(`box-shadow:inset 0 0 0 1px ${colors.secondary}`)
    expect(idle).toContain(`border-color:${colors.gray2}`)
    expect(idle).toContain(`background-color:${colors.white}`)
    expect(idle).toContain('box-shadow:none')
  })

  test('keeps the focus ring in forced colors', () => {
    const css = cssOf(cards())
    expect(css).toMatch(
      /@media \(forced-colors: active\)\{[^}]*:focus-visible\{[^}]*outline:2px solid CanvasText/
    )
  })
})

describe('revealAxisOf', () => {
  test.each([
    ['vertical', 'y'],
    ['horizontal', 'x'],
    [null, 'x']
  ])('maps aria-orientation %s to %s', (orientation, axis) => {
    const strip =
      orientation === null
        ? null
        : {
            getAttribute: name =>
              name === 'aria-orientation' ? orientation : null
          }
    expect(revealAxisOf(strip)).toBe(axis)
  })

  test('revealSelectedSegment follows aria-orientation when the axis is omitted', () => {
    const scrolls = []
    const strip = {
      getAttribute: name => (name === 'aria-orientation' ? 'vertical' : null),
      scrollHeight: 900,
      clientHeight: 300,
      scrollWidth: 300,
      clientWidth: 300,
      querySelector: () => ({ offsetTop: 500, offsetHeight: 100 }),
      scrollTo: options => scrolls.push(options)
    }
    revealSelectedSegment(strip)
    expect(scrolls).toEqual([{ top: 400, behavior: 'smooth' }])
  })
})

describe('useStripRef', () => {
  test('reuses the caller ref, or keeps one of its own', async () => {
    const seen = []
    const provided = { current: null }
    const Probe = ({ trackRef }) => {
      seen.push(useStripRef(trackRef))
      return null
    }
    const root = createHeadlessRoot()
    try {
      await act(async () =>
        root.render(createElement(Probe, { trackRef: provided }))
      )
      await act(async () => root.render(createElement(Probe, {})))
      expect(seen[0]).toBe(provided)
      expect(seen[1]).toEqual({ current: null })
      expect(seen[1]).not.toBe(provided)
    } finally {
      await act(async () => root.unmount())
      vi.unstubAllGlobals()
    }
  })
})

describe('revealSelectedSegment on the vertical axis', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const verticalStrip = ({
    scrollHeight = 900,
    clientHeight = 300,
    tab = { offsetTop: 500, offsetHeight: 100 }
  } = {}) => {
    const scrolls = []
    return {
      scrolls,
      strip: {
        scrollHeight,
        clientHeight,
        scrollWidth: 300,
        clientWidth: 300,
        querySelector: () => tab,
        scrollTo: options => scrolls.push(options)
      }
    }
  }

  test('centers the selected card in an overflowing list', () => {
    const { strip, scrolls } = verticalStrip()
    revealSelectedSegment(strip, 'y')
    expect(scrolls).toEqual([{ top: 400, behavior: 'smooth' }])
  })

  test('does not scroll a list that fits', () => {
    const { strip, scrolls } = verticalStrip({
      scrollHeight: 300,
      clientHeight: 300
    })
    revealSelectedSegment(strip, 'y')
    expect(scrolls).toEqual([])
  })

  test('jumps without smooth scrolling under reduced motion', () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) })
    const { strip, scrolls } = verticalStrip()
    revealSelectedSegment(strip, 'y')
    expect(scrolls).toEqual([{ top: 400, behavior: 'auto' }])
  })

  test.each([
    ['no card is selected', { tab: null }],
    ['the strip has not mounted', { strip: null }]
  ])('does not scroll when %s', (_, shape) => {
    if (shape.strip === null) {
      expect(() => revealSelectedSegment(null, 'y')).not.toThrow()
      return
    }
    const { strip, scrolls } = verticalStrip(shape)
    revealSelectedSegment(strip, 'y')
    expect(scrolls).toEqual([])
  })
})

describe('card track inset', () => {
  test('leaves room for focus rings beside the cards', () => {
    expect(CARD_TRACK_INLINE_SPACE).toBe(1)
  })
})
