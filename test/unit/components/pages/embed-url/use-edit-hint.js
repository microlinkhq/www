import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  HINT_LEAVING_MS,
  HINT_VISIBLE_MS,
  useEditHint
} from '../../../../../src/components/pages/embed-url/use-edit-hint'
import { createHeadlessRoot } from '../../../../utils/headless-root'

const FIRST = { title: 'first' }
const SECOND = { title: 'second' }

describe('useEditHint', () => {
  let root
  let view

  const Probe = ({ data }) => {
    view = useEditHint(data)
    return null
  }

  const render = data =>
    act(async () => root.render(createElement(Probe, { data })))
  const hover = () => act(async () => view.showEditHint())
  const wait = ms => act(async () => vi.advanceTimersByTimeAsync(ms))

  beforeEach(async () => {
    vi.useFakeTimers()
    root = createHeadlessRoot()
    await render(FIRST)
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('shows the hint once per result, then hides it', async () => {
    await hover()
    expect(view.editHint).toBe('visible')
    await wait(HINT_VISIBLE_MS)
    expect(view.editHint).toBe('leaving')
    await wait(HINT_LEAVING_MS)
    expect(view.editHint).toBe('idle')
    await hover()
    expect(view.editHint).toBe('idle')
  })

  test('the timer of an earlier result does not hide the new hint', async () => {
    await hover()
    await wait(HINT_VISIBLE_MS - 1)
    await render(SECOND)
    await hover()
    await wait(1)
    expect(view.editHint).toBe('visible')
  })

  test('a new result hides the hint and stops its timer', async () => {
    await hover()
    await render(SECOND)
    expect(view.editHint).toBe('idle')
    expect(vi.getTimerCount()).toBe(0)
    await wait(HINT_VISIBLE_MS)
    expect(view.editHint).toBe('idle')
  })

  test.each([0, HINT_VISIBLE_MS])(
    'leaves no timer running when unmounted after %ims',
    async elapsed => {
      await hover()
      await wait(elapsed)
      await act(async () => root.unmount())
      expect(vi.getTimerCount()).toBe(0)
    }
  )
})
