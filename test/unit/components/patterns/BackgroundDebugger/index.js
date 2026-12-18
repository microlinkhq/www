import React from 'react'
import { describe, expect, test } from 'vitest'

import { BackgroundDebugger } from '../../../../../src/components/patterns/BackgroundDebugger'
import {
  controlsOf,
  toProps
} from '../../../../../src/components/patterns/BackgroundDebugger/controls'
import { renderMarkup } from '../../../../utils/render-markup'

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
})
