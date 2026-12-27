import { describe, expect, test } from 'vitest'
import React from 'react'

import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'

const h = React.createElement

describe('faq answer plain text', () => {
  test('inline nodes join without extra separators', () => {
    const answer = h(
      'div',
      null,
      'Our SLA is 99.9%. See the live ',
      h('a', { href: '/status' }, 'status'),
      ' of the service.'
    )
    expect(toPlainText(answer)).toBe(
      'Our SLA is 99.9%. See the live status of the service.'
    )
  })

  test('fragment paragraphs join with a space', () => {
    const answer = h(
      React.Fragment,
      null,
      h('div', null, 'First paragraph.'),
      h('div', null, 'Second paragraph.')
    )
    expect(toPlainText(answer)).toBe('First paragraph. Second paragraph.')
  })

  test('list items separate even via the as prop', () => {
    const Box = props => h('div', props)
    const answer = h(
      'div',
      null,
      'Attach it:',
      h(
        Box,
        { as: 'ul' },
        h(Box, { as: 'li' }, 'In the SDK, as apiKey.'),
        h(Box, { as: 'li' }, 'In the API, as a header.')
      )
    )
    expect(toPlainText(answer)).toBe(
      'Attach it: In the SDK, as apiKey. In the API, as a header.'
    )
  })

  test('sentences around a line break or a code sample keep a space', () => {
    const CodeSample = () => h('pre', null, 'code')
    const answer = h(
      'div',
      null,
      'First sentence.',
      h('br'),
      h('br'),
      'Second sentence.',
      h(CodeSample, { mqlCode: {} }),
      'Third sentence.'
    )
    expect(toPlainText(answer)).toBe(
      'First sentence. Second sentence. Third sentence.'
    )
  })

  test('empty and boolean nodes produce empty text', () => {
    expect(toPlainText(null)).toBe('')
    expect(toPlainText(false)).toBe('')
    expect(toPlainText(h('div', null))).toBe('')
  })
})
