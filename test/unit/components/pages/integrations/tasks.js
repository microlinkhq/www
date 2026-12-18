import React, { act } from 'react'
import { ServerStyleSheet } from 'styled-components'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { Tasks } from '../../../../../src/components/pages/integrations/tasks'
import {
  CARD_WIDTH,
  TasksMarquee
} from '../../../../../src/components/pages/integrations/tasks-marquee'
import { TASK_ROWS } from '../../../../../src/components/pages/integrations/tasks-data'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const SECONDS_PER_CARD = 8

const styledOf = element => {
  const sheet = new ServerStyleSheet()
  const html = renderMarkup(sheet.collectStyles(element))
  const css = sheet.getStyleTags()
  sheet.seal()
  return { html, css }
}

const rulesFor = (css, classNames) =>
  classNames
    .map(name =>
      [
        ...css.matchAll(
          new RegExp(`\\.${name}(?![\\w-])([^{]*)\\{([^}]*)\\}`, 'g')
        )
      ]
        .map(([, prelude, body]) => `${prelude}{${body}}`)
        .join(' ')
    )
    .join(' ')

const TASKS = TASK_ROWS.flat()

describe('integrations task marquee', () => {
  test('hides the looping copy from assistive technology', () => {
    const markup = renderMarkup(<Tasks />)
    expect(markup.match(/<li /g)).toHaveLength(TASKS.length * 2)
    const hidden = markup.match(/<li [^>]*aria-hidden="true"[^>]*>/g)
    expect(hidden).toHaveLength(TASKS.length)
    hidden.forEach(tag => expect(tag).toContain('data-clone="true"'))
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

  test('the only buttons copy a prompt, so there is no play or pause control', () => {
    const buttons = renderMarkup(<Tasks />).match(/<button [^>]*>/g)
    expect(buttons).toHaveLength(TASKS.length * 2)
    buttons.forEach(tag => expect(tag).toContain('aria-label="Copy prompt: '))
  })

  test('only the first copy of each card takes keyboard focus', () => {
    const buttons = renderMarkup(<Tasks />).match(/<button [^>]*>/g)
    const skipped = buttons.filter(tag => tag.includes('tabindex="-1"'))
    expect(skipped).toHaveLength(TASKS.length)
  })

  test('clicking a card copies its prompt and says so', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const dom = await mountInFakeDom(<TasksMarquee rows={TASK_ROWS} />)
    const [button] = dom.all(node => node.nodeName === 'BUTTON')
    await act(async () => {
      dom.props(button).onClick()
    })
    expect(writeText).toHaveBeenCalledWith(TASKS[0].prompt)
    expect(button.attributes['data-copied']).toBe('true')
    await dom.unmount()
    vi.unstubAllGlobals()
  })

  test('each row is wider than a 2560px screen, so the loop never shows a gap', () => {
    TASK_ROWS.forEach(row =>
      expect(row.length * CARD_WIDTH).toBeGreaterThan(2560)
    )
  })

  test('every card has its own title, since titles key the cards', () => {
    expect(new Set(TASKS.map(({ title }) => title)).size).toBe(TASKS.length)
  })

  test('the second row runs backwards, for eight seconds a card', () => {
    const { html, css } = styledOf(<Tasks />)
    const rows = [...html.matchAll(/<ul [^>]*?class="([^"]+)"/g)].map(match =>
      rulesFor(css, match[1].split(' '))
    )
    expect(rows).toHaveLength(2)
    expect(rows[0]).not.toMatch(/animation-direction:\s*reverse/)
    expect(rows[1]).toMatch(/animation-direction:\s*reverse/)
    TASK_ROWS.forEach(row =>
      expect(css).toContain(`${row.length * SECONDS_PER_CARD}s`)
    )
  })

  test('hover and leaving the screen pause the rows, and reduced motion stops the loop', () => {
    const { css } = styledOf(<Tasks />)
    expect(css).toMatch(/:hover[^{]*\{[^}]*animation-play-state:\s*paused/)
    expect(css).toMatch(
      /\[data-paused=["']true["']\][^{]*\{[^}]*animation-play-state:\s*paused/
    )
    expect(css).toMatch(
      /@media \(prefers-reduced-motion:\s*reduce\)\{\.[\w-]+\{[^}]*animation:\s*none/
    )
    expect(css).toMatch(
      /@media \(prefers-reduced-motion:\s*reduce\)\{[^{]*\[data-clone=["']true["']\]\{[^}]*display:\s*none/
    )
  })
})

describe('integrations task marquee off screen', () => {
  let dom

  afterEach(async () => {
    await dom?.unmount()
    dom = undefined
    vi.unstubAllGlobals()
  })

  const paused = () =>
    dom.all(node => Object.hasOwn(node.attributes, 'data-paused'))[0]

  test('a missing IntersectionObserver leaves the rows moving', async () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    dom = await mountInFakeDom(<TasksMarquee rows={TASK_ROWS} />)
    expect(paused().attributes['data-paused']).toBe('false')
  })

  test('the latest intersection in one callback wins', async () => {
    let report
    class Observer {
      constructor (callback) {
        report = callback
      }

      observe () {}

      disconnect () {}
    }
    vi.stubGlobal('IntersectionObserver', Observer)
    dom = await mountInFakeDom(<TasksMarquee rows={TASK_ROWS} />)
    expect(paused().attributes['data-paused']).toBe('false')

    await act(async () => {
      report([{ isIntersecting: true }, { isIntersecting: false }])
    })
    expect(paused().attributes['data-paused']).toBe('true')

    await act(async () => {
      report([{ isIntersecting: false }, { isIntersecting: true }])
    })
    expect(paused().attributes['data-paused']).toBe('false')
  })
})
