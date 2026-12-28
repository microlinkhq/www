import { readFileSync } from 'node:fs'

import React, { act } from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  BackgroundDebugger,
  panelFor
} from '../../../../../src/components/patterns/BackgroundDebugger'
import {
  backgroundById,
  backgroundChoice,
  controlsOf,
  presetProps,
  propValue,
  toProps,
  usableBackgrounds
} from '../../../../../src/components/patterns/BackgroundDebugger/controls'
import Panel, {
  Boundary,
  backgroundFromSearch,
  clientBackground,
  componentOf,
  readRegistry,
  serverBackground
} from '../../../../../src/components/patterns/BackgroundDebugger/panel'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('leva', () => ({
  Leva: ({ titleBar }) => titleBar.title,
  button: callback => callback,
  useControls: (schema, folder) =>
    folder ? [{}] : { id: 'silk', panelColor: '#fff' }
}))

const DEBUGGER = '../../../../../src/components/patterns/BackgroundDebugger'
const SILK = {
  id: 'silk',
  label: 'Silk',
  props: [],
  component: async () => ({ default: () => 'silk' })
}

const panelWithBackgrounds = async backgrounds => {
  vi.resetModules()
  vi.doMock(`${DEBUGGER}/controls`, async importOriginal => ({
    ...(await importOriginal()),
    usableBackgrounds: () => backgrounds
  }))
  const panel = await import(`${DEBUGGER}/panel`)
  vi.doUnmock(`${DEBUGGER}/controls`)
  vi.resetModules()
  return panel.default
}

describe('BackgroundDebugger', () => {
  test.each([false, true])(
    'the server renders the background itself when enabled is %s',
    enabled => {
      const html = renderMarkup(
        <BackgroundDebugger enabled={enabled}>
          <i>background</i>
        </BackgroundDebugger>
      )
      expect(html).toBe('<i>background</i>')
    }
  )

  test('a color list becomes one control per color and folds back into a list', () => {
    const controls = controlsOf({
      prop: { name: 'colorStops', type: 'colorArray', label: 'Stops' },
      value: undefined,
      palette: ['#111', '#222']
    })
    expect(controls.map(([key]) => key)).toEqual([
      'colorStops__0',
      'colorStops__1'
    ])
    const values = Object.fromEntries(
      controls.map(([key, control]) => [key, control.value])
    )
    expect(toProps({ ...values, speed: 2 })).toEqual({
      colorStops: ['#111', '#222'],
      speed: 2
    })
  })

  test('numbers keep their range and a prop with no value gets no control', () => {
    const [[, speed]] = controlsOf({
      prop: { name: 'speed', type: 'number', min: 0, max: 3, step: 0.1 },
      value: 1
    })
    expect(speed).toMatchObject({ value: 1, min: 0, max: 3, step: 0.1 })
    expect(controlsOf({ prop: { name: 'label', type: 'text' } })).toEqual([])
  })

  test('a provided color list is kept and an empty one falls back to the palette', () => {
    const colorsOf = value =>
      controlsOf({
        prop: { name: 'colors', type: 'colorArray' },
        value,
        palette: ['#111']
      }).map(([, control]) => control.value)
    expect(colorsOf(['#abc'])).toEqual(['#abc'])
    expect(colorsOf([])).toEqual(['#111'])
  })

  test('a number without a value uses its minimum, then zero', () => {
    const [[, speed]] = controlsOf({
      prop: { name: 'speed', type: 'number', min: 0.2, max: 3, step: 0.1 }
    })
    const [[, scale]] = controlsOf({
      prop: { name: 'scale', type: 'number' }
    })
    expect(speed.value).toBe(0.2)
    expect(scale.value).toBe(0)
  })

  test('a choice keeps its options and a filled text prop keeps its control', () => {
    expect(
      controlsOf({
        prop: {
          name: 'mode',
          type: 'select',
          options: ['a', 'b'],
          label: 'Mode'
        },
        value: 'b'
      })
    ).toEqual([['mode', { value: 'b', options: ['a', 'b'], label: 'Mode' }]])
    expect(
      controlsOf({ prop: { name: 'label', type: 'text' }, value: 'Hello' })
    ).toEqual([['label', { value: 'Hello', label: 'label' }]])
  })

  test('the background pick falls through empty values to the preset id', () => {
    expect(
      backgroundChoice({
        linked: 'aurora',
        initialId: 'silk',
        fallbackId: 'beams'
      })
    ).toBe('aurora')
    expect(
      backgroundChoice({ linked: '', initialId: 'silk', fallbackId: 'beams' })
    ).toBe('silk')
    expect(
      backgroundChoice({ linked: null, initialId: '', fallbackId: 'beams' })
    ).toBe('beams')
    expect(backgroundById([{ id: 'a' }, { id: 'b' }], 'b').id).toBe('b')
    expect(backgroundById([{ id: 'a' }], 'missing').id).toBe('a')
    expect(presetProps({ id: 'silk', props: { speed: 1 } }, 'silk')).toEqual({
      speed: 1
    })
    expect(presetProps({ id: 'silk', props: { speed: 1 } }, 'beams')).toEqual(
      {}
    )
    expect(presetProps(undefined, 'silk')).toEqual({})
    expect(propValue({ speed: 0 }, 'speed', 1)).toBe(0)
    expect(propValue({}, 'speed', 1)).toBe(1)
    expect(
      usableBackgrounds([
        { id: 'silk', component: () => {} },
        { id: 'css' }
      ]).map(item => item.id)
    ).toEqual(['silk'])
  })

  test('the production bundle has no debugger panel', () => {
    expect(panelFor('production')).toBeNull()
    expect(panelFor('development')).not.toBeNull()
  })

  test('a fetched registry lists every file it exports', () => {
    const silk = { id: 'silk' }
    const beams = { id: 'beams' }
    const fetched = key => ({
      BACKGROUNDS: key === './a.js' ? [silk] : [beams]
    })
    fetched.keys = () => ['./a.js', './b.js']
    expect(readRegistry(() => fetched)).toEqual([silk, beams])
  })

  test('a registry that cannot be read is empty', () => {
    expect(
      readRegistry(() => {
        throw new Error('require.context is not a function')
      })
    ).toEqual([])
  })

  test('webpack sees the registry call and not a typeof guard', () => {
    const source = readFileSync(
      new URL(
        '../../../../../src/components/patterns/BackgroundDebugger/panel.js',
        import.meta.url
      ),
      'utf8'
    )
    expect(source).toContain(
      "require.context('../../../../.background-lab', false, /^\\.\\/registry\\.js$/)"
    )
    expect(source).not.toContain('typeof require.context')
  })

  test('the page query picks the background and the server snapshot does not', () => {
    expect(backgroundFromSearch('?bg=silk')).toBe('silk')
    expect(backgroundFromSearch('')).toBeNull()
    const previous = global.window
    global.window = { location: { search: '?bg=silk' } }
    try {
      expect(clientBackground()).toBe('silk')
      expect(serverBackground()).toBeNull()
    } finally {
      if (previous === undefined) delete global.window
      else global.window = previous
    }
  })

  test('an empty registry leaves the page in place', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(
      renderMarkup(
        <Panel>
          <i>background</i>
        </Panel>
      )
    ).toBe('<i>background</i>')
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('backgrounds:fetch')
    )
    warn.mockRestore()
  })

  test('each background is loaded once', () => {
    const load = () => Promise.resolve({ default: () => null })
    const silk = { id: 'tested-silk', component: load }
    expect(componentOf(silk)).toBe(componentOf(silk))
    expect(componentOf({ id: 'tested-beams', component: load })).not.toBe(
      componentOf(silk)
    )
  })

  test('a background that crashes shows its message', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const Boom = () => {
      throw new Error('bad silk')
    }
    const dom = await mountInFakeDom(
      <Boundary>
        <Boom />
      </Boundary>
    )
    expect(dom.text()).toContain('bad silk')
    await dom.unmount()
    error.mockRestore()
  })

  test('the controls render on the page, outside the element under test', async () => {
    const DebugPanel = await panelWithBackgrounds([SILK])
    const dom = await mountInFakeDom(<section />, {
      window: {
        location: new URL('http://localhost/free'),
        history: { replaceState: () => {} }
      }
    })
    dom.document.body = dom.document.createElement('body')
    await dom.rerender(
      <section>
        <DebugPanel />
      </section>
    )
    await vi.waitFor(() => expect(dom.text()).toBe('silk'))
    expect(dom.document.body.textContent).toBe('Background debugger')
    await dom.unmount()
  })

  test('the panel mounts only after the client enables it', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const off = await mountInFakeDom(
      <BackgroundDebugger enabled={false}>
        <i>background</i>
      </BackgroundDebugger>
    )
    expect(off.text()).toBe('background')
    expect(warn).not.toHaveBeenCalled()
    await off.unmount()

    warn.mockClear()
    const on = await mountInFakeDom(
      <BackgroundDebugger enabled>
        <i>background</i>
      </BackgroundDebugger>
    )
    await act(async () => {
      await Promise.resolve()
    })
    expect(on.text()).toBe('background')
    expect(warn).toHaveBeenCalled()
    await on.unmount()
    warn.mockRestore()
  })
})
