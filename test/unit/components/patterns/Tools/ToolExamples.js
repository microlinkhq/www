import React from 'react'
import { describe, expect, test, vi } from 'vitest'
import { ToolExamples } from '../../../../../src/components/patterns/Tools/ToolExamples'

const EXAMPLES = [
  { label: 'one', url: 'https://example.com/a?b=c' },
  { label: 'two', url: 'https://example.com/d' }
]

const linksOf = element =>
  React.Children.toArray(element.props.children)
    .flatMap(child => React.Children.toArray(child.props?.children ?? []))
    .filter(child => child.props?.href)

const render = onPick =>
  linksOf(ToolExamples({ examples: EXAMPLES, path: '/tools/x', onPick }))

const click = (link, event = {}) => {
  const preventDefault = vi.fn()
  link.props.onClick({
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    ...event,
    preventDefault
  })
  return preventDefault
}

describe('ToolExamples', () => {
  test('links each example to the tool with its url encoded', () => {
    expect(render(() => {}).map(link => link.props.href)).toEqual([
      '/tools/x?url=https%3A%2F%2Fexample.com%2Fa%3Fb%3Dc',
      '/tools/x?url=https%3A%2F%2Fexample.com%2Fd'
    ])
  })

  test('a plain click picks the example in place', () => {
    const onPick = vi.fn()
    const [first] = render(onPick)
    expect(click(first)).toHaveBeenCalledOnce()
    expect(onPick).toHaveBeenCalledWith(EXAMPLES[0].url)
  })

  test.each([
    ['metaKey', { metaKey: true }],
    ['ctrlKey', { ctrlKey: true }],
    ['shiftKey', { shiftKey: true }],
    ['altKey', { altKey: true }],
    ['middle button', { button: 1 }]
  ])('a %s click is left to the browser', (_, event) => {
    const onPick = vi.fn()
    const [first] = render(onPick)
    expect(click(first, event)).not.toHaveBeenCalled()
    expect(onPick).not.toHaveBeenCalled()
  })

  test('mouse down keeps focus in the field', () => {
    const [first] = render(() => {})
    const preventDefault = vi.fn()
    first.props.onMouseDown({ preventDefault })
    expect(preventDefault).toHaveBeenCalledOnce()
  })
})
