import path from 'node:path'
import { expect, test, vi } from 'vitest'

import { evaluate } from '../utils/evaluate-module'

test('Gatsby asks the in-place check before it scrolls', () => {
  const shouldUpdateScroll = vi.fn()
  const browser = evaluate(path.resolve('gatsby-browser.js'), request =>
    request.endsWith('/in-place-navigation') ? { shouldUpdateScroll } : {}
  )
  expect(browser.shouldUpdateScroll).toBe(shouldUpdateScroll)
})
