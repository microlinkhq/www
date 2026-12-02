import React, { act, useEffect } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import StatusPage, { Head } from '../../../src/pages/status'
import { headingsOf } from '../../utils/headings'
import { createHeadlessRoot } from '../../utils/headless-root'
import { renderMarkup } from '../../utils/render-markup'

const MIN_DESCRIPTION_LENGTH = 70
const MAX_DESCRIPTION_LENGTH = 160

const LOADING = { data: undefined, isLoading: true }
const LOADED = { data: 'nodes 3\n┌ cpu 12%', isLoading: false }
const FAILED = {
  data: undefined,
  error: new Error('Failed to fetch'),
  isLoading: false
}
const STALE = { ...LOADED, error: new Error('Failed to fetch') }
const UNAVAILABLE = 'Couldn’t reach the cluster. Retrying…'

const page = vi.hoisted(() => ({ swr: null, headless: false, title: [] }))

vi.mock('swr', () => ({ default: () => page.swr }))
vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [{}]
}))
vi.mock('components/elements/Meta/Meta', () => ({ default: () => null }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/Box', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/Flex', () => ({
  default: ({ children }) => children
}))
vi.mock('components/elements/Text', () => ({
  default: ({ as: Tag = 'div', role, children }) => {
    useEffect(() => {
      if (Tag !== 'h1') return
      page.title.push('added')
      return () => page.title.push('removed')
    }, [Tag])
    return page.headless ? null : <Tag role={role}>{children}</Tag>
  }
}))

const render = swr => {
  page.swr = swr
  return renderMarkup(<StatusPage />, { url: '/status' })
}

describe('/status', () => {
  test.each([
    ['loading', LOADING, 'Please wait'],
    ['loaded', LOADED, 'nodes 3']
  ])('is titled while %s', (_, swr, content) => {
    const markup = render(swr)
    expect(headingsOf(markup)).toEqual([{ level: 1, text: 'System status' }])
    expect(markup).toContain(content)
  })

  test('says the cluster is unreachable when the first request fails', () => {
    const markup = render(FAILED)
    expect(headingsOf(markup)).toEqual([{ level: 1, text: 'System status' }])
    expect(markup).toContain(UNAVAILABLE)
    expect(markup).toMatch(/role="status"/)
    expect(markup).not.toContain('Please wait')
  })

  test('keeps the last status when a refresh fails', () => {
    const markup = render(STALE)
    expect(markup).toContain('nodes 3')
    expect(markup).not.toContain(UNAVAILABLE)
  })

  test('shows a status without a table and no placeholder text', () => {
    const markup = render({ data: 'nodes 3', isLoading: false })
    expect(markup).toContain('nodes 3')
    expect(markup).not.toContain('undefined')
  })

  test('stops waiting when the cluster answers with an empty status', () => {
    const markup = render({ data: '', isLoading: false })
    expect(markup).not.toContain('Please wait')
    expect(markup).not.toContain(UNAVAILABLE)
    expect(markup).toContain('watch curl -sL')
  })

  test('names the page in its metadata', () => {
    const { title, description } = Head().props
    expect(title).toBe('System status')
    expect(description.length).toBeGreaterThanOrEqual(MIN_DESCRIPTION_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH)
  })

  describe('when the data arrives', () => {
    let root

    beforeEach(() => {
      page.headless = true
      page.title = []
      root = createHeadlessRoot()
    })

    afterEach(async () => {
      await act(async () => root.unmount())
      page.headless = false
      vi.unstubAllGlobals()
    })

    test('keeps the same title element', async () => {
      for (const swr of [LOADING, LOADED]) {
        page.swr = swr
        await act(async () => root.render(<StatusPage />))
      }
      expect(page.title).toEqual(['added'])
    })
  })
})
