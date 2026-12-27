import { describe, expect, test } from 'vitest'
import React from 'react'

import toPlainText from '../../../../../src/components/patterns/Faq/to-plain-text'
import { textOfMarkup } from '../../../../utils/faq-text'
import { renderMarkup } from '../../../../utils/render-markup'

const h = React.createElement

const between = element => h('div', null, 'Be', element, 'fore')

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

  test.each(['a', 'b', 'code', 'em', 'i', 'span', 'strong', 'wbr'])(
    'an empty %s splits no word, as on the page',
    tag => {
      const answer = between(h(tag))
      expect(toPlainText(answer)).toBe('Before')
      expect(textOfMarkup(renderMarkup(answer))).toBe('Before')
    }
  )

  test.each(['abbr', 'kbd', 'mark', 's', 'small', 'sub', 'sup', 'u'])(
    'an empty %s splits no word',
    tag => {
      expect(toPlainText(between(h(tag)))).toBe('Before')
    }
  )

  test.each([
    ['memo', React.memo(() => h('pre'))],
    ['forwardRef', React.forwardRef((props, ref) => h('pre', { ref }))]
  ])('an empty %s component separates words', (_, CodeSample) => {
    expect(toPlainText(between(h(CodeSample)))).toBe('Be fore')
  })

  test('an empty fragment splits no word, as on the page', () => {
    const answer = between(h(React.Fragment))
    expect(toPlainText(answer)).toBe('Before')
    expect(textOfMarkup(renderMarkup(answer))).toBe('Before')
  })

  test('the as prop decides what an empty element is', () => {
    const Box = ({ as: Tag = 'div' }) => h(Tag)
    expect(toPlainText(between(h(Box, { as: 'span' })))).toBe('Before')
    expect(toPlainText(between(h(Box, { as: 'br' })))).toBe('Be fore')
  })

  test.each(['br', 'hr', 'iframe', 'img', 'input', 'video'])(
    'an empty %s separates words, as on the page',
    tag => {
      const answer = between(h(tag))
      expect(toPlainText(answer)).toBe('Be fore')
      expect(textOfMarkup(renderMarkup(answer))).toBe('Be fore')
    }
  )

  test('empty and boolean nodes produce empty text', () => {
    expect(toPlainText(null)).toBe('')
    expect(toPlainText(false)).toBe('')
    expect(toPlainText(h('div', null))).toBe('')
  })
})
