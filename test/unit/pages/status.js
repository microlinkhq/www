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
  default: ({ as: Tag = 'div', children }) => {
    useEffect(() => {
      if (Tag !== 'h1') return
      page.title.push('added')
      return () => page.title.push('removed')
    }, [Tag])
    return page.headless ? null : <Tag>{children}</Tag>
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
