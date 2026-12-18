import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { Tasks } from '../../../../../src/components/pages/integrations/tasks'
import { CARD_WIDTH } from '../../../../../src/components/pages/integrations/tasks-marquee'
import { TASK_ROWS } from '../../../../../src/components/pages/integrations/tasks-data'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const TASKS = TASK_ROWS.flat()

const toggle = dom => dom.all(node => node.nodeName === 'BUTTON')[0]

const rowsPaused = dom =>
  dom.all(node => 'data-paused' in node.attributes)[0].attributes['data-paused']

describe('integrations task marquee', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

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

  test('a visitor can pause and resume the motion', async () => {
    const dom = await mountInFakeDom(<Tasks />)
    expect(rowsPaused(dom)).toBe('false')
    await dom.click(toggle(dom))
    expect(rowsPaused(dom)).toBe('true')
    await dom.click(toggle(dom))
    expect(rowsPaused(dom)).toBe('false')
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
