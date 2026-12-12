import { describe, expect, test } from 'vitest'

import {
  moveHistory,
  startHistory,
  visitEntry
} from '../../../../../../src/components/pages/home/hero/use-run-history'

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
})
