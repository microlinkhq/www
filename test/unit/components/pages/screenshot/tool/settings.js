import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  SCREENSHOT_SETTINGS,
  SettingCheckbox,
  SettingsSection
} from '../../../../../../src/components/pages/screenshot/tool/settings'
import { renderMarkup } from '../../../../../utils/render-markup'

const noop = () => {}

const findInput = element =>
  React.Children.toArray(element.props.children).find(
    ({ type }) => type === 'input'
  )

describe('SettingCheckbox', () => {
  test.each([true, false])('reflects its option when it is %s', cache => {
    const markup = renderMarkup(
      <SettingCheckbox
        name='cache'
        label='Use cache'
        options={{ cache, adblock: !cache }}
        setOptions={noop}
      />
    )

    expect(markup.includes('checked=""')).toBe(cache)
    expect(markup).toContain('Use cache')
  })

  test('changes only its option', () => {
    const setOptions = vi.fn()
    const input = findInput(
      SettingCheckbox({
        name: 'cache',
        label: 'Use cache',
        options: { cache: true },
        setOptions
      })
    )

    input.props.onChange({ target: { checked: false } })
    const [update] = setOptions.mock.calls[0]

    expect(update({ url: 'https://microlink.io', cache: true })).toEqual({
      url: 'https://microlink.io',
      cache: false
    })
  })

  test('shows the help icon only when there is a hint', () => {
    const render = hint =>
      renderMarkup(
        <SettingCheckbox
          name='cache'
          label='Use cache'
          hint={hint}
          options={{ cache: true }}
          setOptions={noop}
        />
      )

    expect(render('Uses the cached screenshot')).toContain('<svg')
    expect(render()).not.toContain('<svg')
  })
})

describe('SettingsSection', () => {
  test('lists its settings in order, then its children', () => {
    const markup = renderMarkup(
      <SettingsSection
        title='Advanced'
        settings={SCREENSHOT_SETTINGS}
        options={{ adblock: true, cache: true }}
        setOptions={noop}
      >
        <p>Add background color</p>
      </SettingsSection>
    )
    const positions = [
      'Advanced',
      'Block ads and banners',
      'Use cache',
      'Add background color'
    ].map(text => markup.indexOf(text))

    expect(positions).not.toContain(-1)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })
})
