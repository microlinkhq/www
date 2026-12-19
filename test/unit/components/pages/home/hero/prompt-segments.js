import { describe, expect, test } from 'vitest'

import {
  PROMPTS,
  parseLocal
} from '../../../../../../src/components/pages/home/hero/constants'
import { promptSegments } from '../../../../../../src/components/pages/home/hero/prompt-segments'

const segmentsOf = text => promptSegments(text, parseLocal(text).vertical)

const find = (text, type) =>
  segmentsOf(text).find(segment => segment.type === type)?.text

describe('promptSegments', () => {
  test.each(Object.values(PROMPTS))('highlights all of "%s"', prompt => {
    expect(segmentsOf(`${prompt} of apple.com`)).toEqual([
      { type: 'action', text: prompt },
      { type: 'text', text: ' of ' },
      { type: 'url', text: 'apple.com' }
    ])
  })

  test.each([
    ['run lighthouse on apple.com', 'run lighthouse'],
    ['Generate a PDF of apple.com', 'Generate a PDF'],
    ['please take a screenshot of apple.com', 'take a screenshot'],
    ['TAKE SCREENSHOT of apple.com', 'TAKE SCREENSHOT'],
    ['apple.com screenshots', 'screenshots'],
    ['generate stripe.com PDF', 'PDF'],
    ['fetch apple.com logo', 'logo'],
    ['fetch the logo of apple.com', 'fetch the logo'],
    ['take apple.com screenshot', 'screenshot'],
    ['extract the video from apple.com', 'extract the video'],
    ['detect technolog', 'detect technolog'],
    ['detect technologies', 'detect technologies'],
    ['get lyrics of youtube.com/watch?v=dQw4w9WgXcQ', 'get lyrics'],
    ['get the transcript of youtube.com/watch?v=abc', 'get the transcript'],
    ['search google maps for restaurants madrid', 'search google maps'],
    ['search google for flights', 'search google']
  ])('in "%s" the action is "%s"', (text, action) => {
    expect(find(text, 'action')).toBe(action)
  })

  test.each(['', 'hello', 'apple.com', 'https://screenshot.com/pdf'])(
    'in "%s" there is no action',
    text => {
      expect(find(text, 'action')).toBe(undefined)
    }
  )

  test('never takes the action from inside the domain', () => {
    expect(segmentsOf('take pdf.com pdf')).toEqual([
      { type: 'text', text: 'take ' },
      { type: 'url', text: 'pdf.com' },
      { type: 'text', text: ' ' },
      { type: 'action', text: 'pdf' }
    ])
  })

  test('skips an action that would wrap around the domain', () => {
    expect(segmentsOf('how apple.com looks')).toEqual([
      { type: 'text', text: 'how ' },
      { type: 'url', text: 'apple.com' },
      { type: 'text', text: ' looks' }
    ])
  })

  test('highlights only the action that will run', () => {
    const text = 'take screenshot of apple.com'
    expect(
      promptSegments(text, 'pdf').some(({ type }) => type === 'action')
    ).toBe(false)
  })

  test.each([
    '',
    '  take  screenshot   of apple.com now ',
    'from https://apple.com/pdf generate PDF',
    'İİ generate PDF of apple.com',
    '<b>generate PDF</b> & apple.com'
  ])('the segments of "%s" add up to what was typed', text => {
    expect(
      segmentsOf(text)
        .map(segment => segment.text)
        .join('')
    ).toBe(text)
  })
})
