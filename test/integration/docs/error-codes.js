import { readFileSync } from 'fs'
import { expect, test } from 'vitest'

import { getErrorMeta } from '../../../src/helpers/api-error'

const read = path =>
  readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8')

const sectionOf = (path, heading) =>
  read(path).split(`## ${heading}`)[1].split('\n## ')[0]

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

test('an animated screenshot past the free plan limit is raised on paid plans', () => {
  const section = sectionOf(
    'src/content/docs/api/basics/error-codes.md',
    'EANIMATEDSCREENSHOT'
  )
  expect(section).toContain('free plan')
  expect(section).toContain('<ProBadge/>')
  expect(section).toContain('paid plan')
  expect(section).not.toContain('API key')

  const animated = read(
    'src/content/docs/api/parameters/screenshot/animated.md'
  )
  const freePlanParagraph = animated
    .split('\n\n')
    .find(paragraph => paragraph.startsWith('On the free plan'))
  expect(freePlanParagraph).toContain(
    'A video that does not finish within {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds returns [EANIMATEDSCREENSHOT]'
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
  expect(getErrorMeta('EIMAGESIZE')).toEqual({
    title: 'Capture too large',
    showRetry: false
  })
  expect(getErrorMeta('EDOWNLOAD')).toEqual({
    title: 'URL is a download',
    showRetry: false
  })
  expect(getErrorMeta('EPDFTOOLARGE').showRetry).toBe(false)
  expect(getErrorMeta('EUNREACHABLE')).toEqual({
    title: 'URL is unreachable',
    showRetry: false
  })
  expect(getErrorMeta('ETIMEOUT').showRetry).toBe(true)
})

test('a google link offers a retry, since Google releases a held link after the wait', () => {
  expect(getErrorMeta('EGOOGLELINK')).toEqual({
    title: 'Google link not resolved',
    showRetry: true
  })
})

test('a lost browser is a 500, and a function page error is not', () => {
  const section = sectionOf(
    'src/content/docs/api/basics/error-codes.md',
    'EBRWSRFAILED'
  )
  expect(section).toContain('HTTP status `500`')
  expect(section).toContain('not a timeout')
  expect(section).toContain(
    'The browser could not complete the request for `<url>`. Send it again.'
  )
  expect(section).toContain('/docs/guides/function/troubleshooting#page-errors')
  expect(getErrorMeta('EBRWSRFAILED').showRetry).toBe(true)

  const pageSection = sectionOf(
    'src/content/docs/guides/function/troubleshooting.md',
    'Page errors'
  )
  expect(pageSection).toContain('`200`')
  expect(pageSection).toContain('isFulfilled: false')
  expect(pageSection).toContain('`ProtocolError`')
  expect(pageSection).toContain('`ContextDestroyedError`')
  expect(pageSection).toContain(
    'The page navigated, closed or detached while the function was using it.'
  )
  expect(pageSection).toContain('/docs/api/basics/error-codes#ebrwsrfailed')
})

test('a function without an API key is documented with the message the API sends', () => {
  expect(documentedCodes).toContain('EFUNCTION')
  expect(
    sectionOf('src/content/docs/api/basics/error-codes.md', 'EFUNCTION')
  ).toContain(
    'You need an API key for using `function` query parameter. The free one works: https://dashboard.microlink.io/signup'
  )
  expect(read('src/content/docs/guides/common/troubleshooting.md')).toContain(
    '| `EFUNCTION` | `function` used without an API key |'
  )
  expect(getErrorMeta('EFUNCTION')).toEqual({
    title: 'Functions need an API key',
    showRetry: false
  })
})

const KEY_REQUIRED_CODES = [
  {
    code: 'EEVALUATE',
    path: 'data.<name>.evaluate',
    troubleshootingRow:
      '| `EEVALUATE` | `evaluate` in a `data` rule used without an API key |',
    title: 'Evaluate needs an API key'
  },
  {
    code: 'ETYPE',
    path: 'data.<name>.type',
    troubleshootingRow:
      '| `ETYPE` | A function as the `type` of a `data` rule used without an API key |',
    title: 'Type functions need an API key'
  },
  {
    code: 'EDEDUPE',
    path: 'data.<name>.type.1.dedupe',
    troubleshootingRow:
      '| `EDEDUPE` | `dedupe` in a `data` rule used without an API key |',
    title: 'Dedupe needs an API key'
  },
  {
    code: 'ESCRIPTS',
    path: 'scripts',
    troubleshootingRow: '| `ESCRIPTS` | `scripts` used without an API key |',
    title: 'Scripts need an API key'
  },
  {
    code: 'EMODULES',
    path: 'modules',
    troubleshootingRow: '| `EMODULES` | `modules` used without an API key |',
    title: 'Modules need an API key'
  },
  {
    code: 'ENETWORK',
    path: 'network',
    troubleshootingRow: '| `ENETWORK` | `network` used without an API key |',
    title: 'Network needs an API key'
  }
]

const openApiCodes = JSON.parse(read('static/openapi.json')).components.schemas
  .Error.properties.code.enum

KEY_REQUIRED_CODES.forEach(({ code, path, troubleshootingRow, title }) => {
  test(`${code} is documented with the message the API sends`, () => {
    const section = sectionOf(
      'src/content/docs/api/basics/error-codes.md',
      code
    )
    expect(documentedCodes).toContain(code)
    expect(section).toContain(
      `You need an API key for using \`${path}\` query parameter. The free one works: https://dashboard.microlink.io/signup`
    )
    expect(section).toContain('/docs/api/basics/authentication')
    expect(
      redirects.find(redirect => redirect.source === `/${code.toLowerCase()}`)
        ?.destination
    ).toBe(`/docs/api/basics/error-codes#${code.toLowerCase()}`)
    expect(read('src/content/docs/guides/common/troubleshooting.md')).toContain(
      troubleshootingRow
    )
    expect(openApiCodes).toContain(code)
    expect(getErrorMeta(code)).toEqual({ title, showRetry: false })
  })
})

test('EPROMPT asks for a paid plan, since a free key does not unlock prompt', () => {
  const section = sectionOf(
    'src/content/docs/api/basics/error-codes.md',
    'EPROMPT'
  )
  expect(section).toContain('a free API key both refuse it')
  expect(section).toContain('[paid plan](/pricing)')
  expect(section).not.toContain('<ProBadge')
  expect(section).not.toContain('The free one works')
  expect(read('src/content/docs/guides/common/troubleshooting.md')).toContain(
    '| `EPROMPT` | `prompt` used without a paid plan |'
  )
  expect(openApiCodes).toContain('EPROMPT')
  expect(getErrorMeta('EPROMPT')).toEqual({
    title: 'Prompt needs a paid plan',
    showRetry: false
  })
})

test('EIMAGESIZE documents the side and pixel limits of a capture', () => {
  const imageSize = sectionOf(
    'src/content/docs/api/basics/error-codes.md',
    'EIMAGESIZE'
  )
  expect(imageSize).toContain(
    'The capture would be larger than its image format can hold, or larger than image processing can hold.'
  )
  expect(imageSize).toContain('A WebP image holds at most 16,383 pixels a side')
  expect(imageSize).toContain('a JPEG at most 65,535')
  expect(imageSize).toContain('The JPEG limit is 65,500')
  expect(imageSize).toContain(
    'Without `overlay`, use `png`, which has no side limit'
  )
  expect(imageSize).toContain(
    '`jpeg` also works when both sides are at most 65,500 pixels'
  )
  expect(imageSize).toContain(
    'With `overlay` or `screenshot.overlay`, use `png` and drop the overlay'
  )
  expect(imageSize).toContain(
    'a canvas over 32,767 pixels a side fails in any type, unless `overlay.background` is an image and there is no `overlay.browser`'
  )
  expect(imageSize).toContain(
    '268,402,689 pixels in total, whatever the `type`'
  )
  expect(imageSize).toContain(
    'the overlay canvas unless `overlay.background` is an image and there is no `overlay.browser`, in which case it applies to the capture'
  )
  expect(imageSize).toContain(
    'the capture Microlink checks for a blank page under the default `waitUntil` `auto`'
  )
  expect(imageSize).toContain(
    'a [pdf](/docs/api/parameters/pdf) or [brand](/docs/api/parameters/brand) request'
  )
  expect(imageSize).toContain(
    'For the overlay, drop `overlay` or capture a smaller area'
  )
  expect(imageSize).toContain(
    'For the blank page check, use a lower `deviceScaleFactor` or a smaller `viewport`, `clip` or `element`'
  )

  const fullPage = read(
    'src/content/docs/api/parameters/screenshot/fullPage.md'
  )
  expect(fullPage).toContain('Use PNG for a page too tall for WebP or JPEG')
  expect(fullPage).toContain(
    'JPEG also works when both sides are at most 65,500 pixels'
  )
  expect(fullPage).toContain(
    'With [overlay](/docs/api/parameters/screenshot/overlay), use PNG and drop the overlay'
  )
  expect(read('src/content/docs/api/parameters/screenshot/type.md')).toContain(
    'Without [overlay](/docs/api/parameters/screenshot/overlay), PNG has no side limit'
  )
})

test('EURITOOLONG scopes the URL limit to the Pro endpoint', () => {
  const section = sectionOf(
    'src/content/docs/api/basics/error-codes.md',
    'EURITOOLONG'
  )
  expect(section).toContain('The URL is longer than 16,384 characters.')
  expect(section).toContain('On `pro.microlink.io`')
  expect(section).toContain('status `414`')
  expect(openApiCodes).toContain('EURITOOLONG')
  expect(getErrorMeta('EURITOOLONG')).toEqual({
    title: 'URL too long',
    showRetry: false
  })
})

test('ESCREENSHOTTOOLARGE offers a smaller capture or more time', () => {
  const section = sectionOf(
    'src/content/docs/api/basics/error-codes.md',
    'ESCREENSHOTTOOLARGE'
  )
  expect(section).toContain('status `422`')
  expect(section).toContain('drop `screenshot.fullPage`')
  expect(section).toContain('/docs/api/parameters/screenshot/clip')
  expect(section).toContain('/docs/api/parameters/screenshot/element')
  expect(section).toContain('/docs/api/parameters/detach')
  expect(openApiCodes).toContain('ESCREENSHOTTOOLARGE')
  expect(
    read('src/content/docs/api/parameters/screenshot/fullPage.md')
      .split('\n')
      .find(line => line.startsWith('- **Infinite scroll.**'))
  ).toContain('/docs/api/basics/error-codes#escreenshottoolarge')
  expect(getErrorMeta('ESCREENSHOTTOOLARGE')).toEqual({
    title: 'Page too tall',
    showRetry: false
  })
})

test('EUNREACHABLE covers both no response and an undisplayable error status', () => {
  const section = sectionOf(
    'src/content/docs/api/basics/error-codes.md',
    'EUNREACHABLE'
  )
  expect(section).toContain('The URL did not respond after 9.5s.')
  expect(section).toContain(
    'The URL answered 404 with a response the browser cannot show.'
  )
  expect(section).toContain('error status (`400` or above)')
  expect(section).toContain(
    '[screenshot](/docs/api/parameters/screenshot), [pdf](/docs/api/parameters/pdf), [brand](/docs/api/parameters/brand) and [network](/docs/api/parameters/network)'
  )
  expect(section).toContain('HTTP status `424`')

  const urlDoc = read('src/content/docs/api/parameters/url.md')
  expect(urlDoc).toContain(
    '- **EUNREACHABLE**: The URL sent no response in the time Microlink waited for it, or answered an error status with a response the browser cannot show'
  )

  const troubleshooting = read(
    'src/content/docs/guides/common/troubleshooting.md'
  )
  expect(troubleshooting).toContain(
    'When `EUNREACHABLE` says the URL did not respond'
  )
  expect(troubleshooting).toContain(
    'When the message says the URL answered a status with a response the browser cannot show'
  )
  expect(troubleshooting).not.toContain('`EUNREACHABLE` means the target sent')

  const detachDoc = read('src/content/docs/api/parameters/detach/index.md')
  expect(detachDoc).toContain('the page was unreachable')
})
