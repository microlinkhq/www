import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useOptionToggles } from '../../../../src/components/hook/use-option-toggles'
import { OptionToggles } from '../../../../src/components/patterns/OptionToggles/OptionToggles'
import { mountInFakeDom } from '../../../utils/fake-dom'
import { optionCheckbox, setOption } from '../../../utils/option-toggles'

vi.mock('helpers/gtag', () => ({
  trackEvent: (...args) => globalThis.__trackEvent(...args)
}))

const TOGGLES = [
  { name: 'images', label: 'Images', defaultValue: true, params: () => ({}) },
  {
    name: 'chunk',
    label: 'Chunks',
    defaultValue: false,
    params: () => ({})
  },
  {
    name: 'toc',
    label: 'Table of contents',
    defaultValue: true,
    params: () => ({}),
    disabledWhen: values => values.chunk === true
  }
]

const Demo = ({ onChange }) => {
  const [values, handleToggle] = useOptionToggles({
    toggles: TOGGLES,
    product: 'markdown',
    onChange
  })
  return (
    <OptionToggles
      label='Markdown options'
      toggles={TOGGLES}
      values={values}
      onToggle={handleToggle}
    />
  )
}

let page
let events
let changes

const checkbox = name => page.props(optionCheckbox(page, name))

beforeEach(async () => {
  events = []
  changes = []
  vi.stubGlobal('__trackEvent', (...args) => events.push(args))
  page = await mountInFakeDom(
    <Demo onChange={values => changes.push(values)} />
  )
})

afterEach(async () => {
  await page.unmount()
  vi.unstubAllGlobals()
})

describe('useOptionToggles', () => {
  test('starts every checkbox at its default and reports nothing', () => {
    expect(TOGGLES.map(({ name }) => checkbox(name).checked)).toEqual([
      true,
      false,
      true
    ])
    expect(events).toEqual([])
    expect(changes).toEqual([])
  })

  test('a change hands every value to onChange and tracks it', async () => {
    await setOption(page, 'images', false)
    expect(changes).toEqual([{ images: false, chunk: false, toc: true }])
    expect(events).toEqual([
      ['demo option', { product: 'markdown', option: 'images', checked: false }]
    ])
    expect(checkbox('images').checked).toBe(false)
  })

  test('a disabled toggle reads unchecked until its condition clears', async () => {
    await setOption(page, 'chunk', true)
    expect(checkbox('toc')).toMatchObject({ checked: false, disabled: true })
    await setOption(page, 'chunk', false)
    expect(checkbox('toc')).toMatchObject({ checked: true, disabled: false })
    expect(changes.at(-1)).toEqual({ images: true, chunk: false, toc: true })
  })

  test('the group is a fieldset named by its legend', () => {
    const [legend] = page.all(node => node.nodeName === 'LEGEND')
    expect(legend.parentNode.nodeName).toBe('FIELDSET')
    expect(legend.textContent).toBe('Markdown options')
  })
})
