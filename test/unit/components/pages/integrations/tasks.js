import React from 'react'
import { describe, expect, test } from 'vitest'

import { Tasks } from '../../../../../src/components/pages/integrations/tasks'
import { CARD_WIDTH } from '../../../../../src/components/pages/integrations/tasks-marquee'
import { TASK_ROWS } from '../../../../../src/components/pages/integrations/tasks-data'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const TASKS = TASK_ROWS.flat()

describe('integrations task marquee', () => {
  test('hides the looping copy from assistive technology', () => {
    const markup = renderMarkup(<Tasks />)
    expect(markup.match(/<li /g)).toHaveLength(TASKS.length * 2)
    expect(markup.match(/<li [^>]*aria-hidden="true"/g)).toHaveLength(
      TASKS.length
    )
    TASKS.forEach(({ title }) => expect(textOf(markup)).toContain(title))
  })

  test('styling props stay out of the HTML', () => {
    expect(renderMarkup(<Tasks />)).not.toMatch(/<ul[^>]* (duration|reverse)=/)
  })

  test('no prompt asks for clicking or typing, which the agent steps rule out', () => {
    TASKS.forEach(({ prompt }) =>
      expect(prompt).not.toMatch(/\b(click|type|sign in|log in)\b/i)
    )
  })

  test('renders no play or pause control', () => {
    expect(renderMarkup(<Tasks />)).not.toContain('<button')
  })

  test('each row is wider than a 2560px screen, so the loop never shows a gap', () => {
    TASK_ROWS.forEach(row =>
      expect(row.length * CARD_WIDTH).toBeGreaterThan(2560)
    )
  })

  test('every card has its own title, since titles key the cards', () => {
    expect(new Set(TASKS.map(({ title }) => title)).size).toBe(TASKS.length)
  })
})
