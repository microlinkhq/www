import React from 'react'
import { expect, test } from 'vitest'

import MultiCodeEditorInteractive from '../../../../../src/components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import { renderMarkup } from '../../../../utils/render-markup'

const RESPONSE = {
  body: new TextEncoder().encode('{}'),
  headers: { 'content-type': 'application/json' }
}

const EDITORS_ON_PAGE = 2

test('each editor on a page wires its view tabs to its own panel', () => {
  const html = renderMarkup(
    <>
      {Array.from({ length: EDITORS_ON_PAGE }, (_, index) => (
        <MultiCodeEditorInteractive
          key={index}
          mqlCode={{ url: 'https://example.com' }}
          defaultResponseData={RESPONSE}
        />
      ))}
    </>
  )
  const codeTabs = [
    ...html.matchAll(
      /<button[^>]*id="([^"]+)"[^>]*role="tab"[^>]*aria-selected="true"[^>]*aria-controls="([^"]+)"/g
    )
  ].map(([, id, controls]) => ({ id, controls }))
  const panels = [
    ...html.matchAll(
      /role="tabpanel"[^>]*id="([^"]+)"[^>]*aria-labelledby="([^"]+)"/g
    )
  ].map(([, id, labelledBy]) => ({ id, labelledBy }))

  expect(codeTabs).toHaveLength(EDITORS_ON_PAGE)
  expect(new Set(panels.map(({ id }) => id)).size).toBe(EDITORS_ON_PAGE)
  expect(panels).toEqual(
    codeTabs.map(({ id, controls }) => ({ id: controls, labelledBy: id }))
  )
})

test.each([
  ['before the first response', {}],
  [
    'in body preview mode',
    { bodyPreviewOnly: true, defaultResponseData: RESPONSE }
  ]
])('shows no tabs and no tabpanel %s', (_, props) => {
  const html = renderMarkup(
    <MultiCodeEditorInteractive
      mqlCode={{ url: 'https://example.com' }}
      {...props}
    />
  )
  expect(html).not.toMatch(/role="tab(list|panel)?"/)
  expect(html).not.toContain('aria-labelledby')
})

const OPEN_IN_BROWSER = 'aria-label="Open API request in browser"'

test.each([
  [
    'a keyless example opens in the browser',
    { url: 'https://example.com' },
    true
  ],
  [
    'a keyed example does not, since a browser cannot send x-api-key',
    {
      apiKey: 'YOUR_API_TOKEN',
      url: 'https://example.com',
      function: '() => 1'
    },
    false
  ]
])('%s', (_, mqlCode, opens) => {
  const html = renderMarkup(
    <MultiCodeEditorInteractive
      mqlCode={mqlCode}
      defaultResponseData={RESPONSE}
    />
  )
  expect(html.includes(OPEN_IN_BROWSER)).toBe(opens)
})

test.each([
  ['no content type', {}],
  ['no headers', undefined]
])('renders a response with %s', (_, headers) => {
  const html = renderMarkup(
    <MultiCodeEditorInteractive
      mqlCode={{ url: 'https://example.com' }}
      defaultResponseData={{ ...RESPONSE, headers }}
    />
  )
  expect(html).toContain('role="tabpanel"')
})
