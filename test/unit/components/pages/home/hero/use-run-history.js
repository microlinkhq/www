import React, { act } from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  moveHistory,
  startHistory,
  historyDirection,
  stepHistory,
  useRunHistory,
  visitEntry
} from '../../../../../../src/components/pages/home/hero/use-run-history'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

const screenshot = { q: 'take screenshot of apple.com', product: null }
const pdf = { q: 'generate PDF of raycast.com', product: 'pdf' }
const text = { q: 'extract text of vercel.com', product: 'text' }

describe('hero run history', () => {
  test('starts on the initial entry with nothing to go back or forward to', () => {
    const history = startHistory(screenshot)
    expect(history).toEqual({ entries: [screenshot], index: 0 })
    expect(moveHistory(history, -1)).toBe(history)
    expect(moveHistory(history, 1)).toBe(history)
  })

  test('a run is appended and becomes current', () => {
    const history = visitEntry(startHistory(screenshot), pdf)
    expect(history).toEqual({ entries: [screenshot, pdf], index: 1 })
  })

  test('running the current entry again does not add a duplicate', () => {
    const history = visitEntry(startHistory(screenshot), pdf)
    expect(visitEntry(history, { ...pdf })).toBe(history)
  })

  test('back then forward returns to the same entry', () => {
    const history = visitEntry(startHistory(screenshot), pdf)
    const back = moveHistory(history, -1)
    expect(back.entries[back.index]).toBe(screenshot)
    const forward = moveHistory(back, 1)
    expect(forward.entries[forward.index]).toBe(pdf)
  })

  test('a new run after going back drops the forward entries', () => {
    const back = moveHistory(visitEntry(startHistory(screenshot), pdf), -1)
    expect(visitEntry(back, text)).toEqual({
      entries: [screenshot, text],
      index: 1
    })
  })

  test('a visit with no current entry appends', () => {
    expect(visitEntry({ entries: [], index: 0 }, screenshot)).toEqual({
      entries: [screenshot],
      index: 0
    })
  })

  test('stepping off either end does not move', () => {
    const history = startHistory(screenshot)
    expect(stepHistory(history, -1)).toBeNull()
    expect(stepHistory(history, 1)).toBeNull()
  })

  test('stepping back lands on the previous entry', () => {
    const history = visitEntry(startHistory(screenshot), pdf)
    const next = stepHistory(history, -1)
    expect(next.entries[next.index]).toBe(screenshot)
  })
})

test('a negative step is back and zero or a positive step is forward', () => {
  expect(historyDirection(-1)).toBe('back')
  expect(historyDirection(0)).toBe('forward')
  expect(historyDirection(1)).toBe('forward')
})

test('stepping past either end leaves the history as it was', async () => {
  let history
  const Probe = () => {
    history = useRunHistory(screenshot)
    return null
  }
  const step = offset => act(async () => history.step(offset))

  const page = await mountInFakeDom(<Probe />)
  expect(await step(-1)).toBeNull()
  expect(await step(1)).toBeNull()
  expect(history).toMatchObject({ entries: [screenshot], index: 0 })

  await act(async () => history.visit(pdf.q, pdf.product))
  expect(await step(-1)).toEqual(screenshot)
  expect(history.index).toBe(0)
  await page.unmount()
  vi.unstubAllGlobals()
})
