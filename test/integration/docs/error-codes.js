import { readFileSync } from 'fs'
import { expect, test } from 'vitest'

import { getErrorMeta } from '../../../src/helpers/api-error'

const read = path =>
  readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8')

const documentedCodes = read('src/content/docs/api/basics/error-codes.md')
  .split('\n')
  .filter(line => line.startsWith('## '))
  .map(line => line.slice(3).trim())

const { redirects } = JSON.parse(read('vercel.json'))

test('every error code has a heading', () => {
  expect(documentedCodes.length).toBeGreaterThan(0)
  documentedCodes.forEach(code => expect(code).toBe(code.toUpperCase()))
})

// The API answers with `more: https://microlink.io/<code>`, so a code without
// its redirect ships a 404 to whoever hits the error.
test('every error code resolves from its short URL', () => {
  documentedCodes.forEach(code => {
    const source = `/${code.toLowerCase()}`
    const redirect = redirects.find(redirect => redirect.source === source)

    expect(redirect, `missing redirect for ${source}`).toBeDefined()
    expect(redirect.destination).toBe(
      `/docs/api/basics/error-codes#${code.toLowerCase()}`
    )
  })
})

test('an animated screenshot that needs more time is documented', () => {
  expect(documentedCodes).toContain('EANIMATEDSCREENSHOT')
})

test('an animated screenshot past the free plan limit is raised on Pro', () => {
  const section = read('src/content/docs/api/basics/error-codes.md')
    .split('## EANIMATEDSCREENSHOT')[1]
    .split('\n## ')[0]
  expect(section).toContain('free plan')
  expect(section).toContain('<ProBadge/>')
  expect(section).toContain('Pro plan')
  expect(section).not.toContain('API key')

  const animated = read(
    'src/content/docs/api/parameters/screenshot/animated.md'
  )
  expect(animated).toContain(
    'On the free plan, a video that does not finish within {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds returns [EANIMATEDSCREENSHOT]'
  )
  expect(animated).not.toContain('free endpoint')
})

test('a code with no retry path does not offer one', () => {
  expect(getErrorMeta('EANIMATEDSCREENSHOT')).toEqual({
    title: 'Animated screenshot needs more time',
    showRetry: false
  })
  expect(getErrorMeta('EPAGERANGE')).toEqual({
    title: 'Page range not found',
    showRetry: false
  })
  expect(getErrorMeta('EPDFTOOLARGE').showRetry).toBe(false)
  expect(getErrorMeta('EUNREACHABLE').showRetry).toBe(false)
  expect(getErrorMeta('ETIMEOUT').showRetry).toBe(true)
})

test('a google link offers a retry, since Google releases a held link after the wait', () => {
  expect(getErrorMeta('EGOOGLELINK')).toEqual({
    title: 'Google link not resolved',
    showRetry: true
  })
})

test('a lost browser is a 500, and a function page error is not', () => {
  const section = read('src/content/docs/api/basics/error-codes.md')
    .split('## EBRWSRFAILED')[1]
    .split('\n## ')[0]
  expect(section).toContain('HTTP status `500`')
  expect(section).toContain('not a timeout')
  expect(section).toContain(
    'The browser could not complete the request for `<url>`. Send it again.'
  )
  expect(section).toContain('/docs/guides/function/troubleshooting#page-errors')
  expect(getErrorMeta('EBRWSRFAILED').showRetry).toBe(true)

  const pageErrors = read(
    'src/content/docs/guides/function/troubleshooting.md'
  ).split('## Page errors')[1]
  expect(pageErrors).toBeDefined()
  const pageSection = pageErrors.split('\n## ')[0]
  expect(pageSection).toContain('`200`')
  expect(pageSection).toContain('isFulfilled: false')
  expect(pageSection).toContain('`ProtocolError`')
  expect(pageSection).toContain('`ContextDestroyedError`')
  expect(pageSection).toContain(
    'The page navigated, closed or detached while the function was using it.'
  )
  expect(pageSection).toContain('/docs/api/basics/error-codes#ebrwsrfailed')
})
