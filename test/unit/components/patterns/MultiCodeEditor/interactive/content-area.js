import React from 'react'
import { expect, test } from 'vitest'

import ContentArea from '../../../../../../src/components/patterns/MultiCodeEditor/interactive/content-area'
import { renderMarkup } from '../../../../../utils/render-markup'

const JSON_RESPONSE = {
  body: new TextEncoder().encode('{}'),
  headers: { 'content-type': 'application/json' }
}

const TEXT_RESPONSE = {
  ...JSON_RESPONSE,
  headers: { 'content-type': 'text/plain' }
}

const panelOf = html => {
  const [, id, labelledBy] = html.match(
    /role="tabpanel"[^>]*id="([^"]+)"[^>]*aria-labelledby="([^"]+)"/
  )
  return { id, labelledBy }
}

test.each([
  ['code', JSON_RESPONSE],
  ['body', JSON_RESPONSE],
  ['body', TEXT_RESPONSE],
  ['headers', JSON_RESPONSE]
])('the %s view renders the panel its tab controls', (view, responseData) => {
  const html = renderMarkup(
    <ContentArea
      viewsId='editor'
      activeView={view}
      code=''
      setCode={() => {}}
      responseData={responseData}
      language='Node.js'
      codeSnippets={{}}
    />
  )
  expect(panelOf(html)).toEqual({
    id: `editor-tabpanel-${view}`,
    labelledBy: `editor-view-button-${view}`
  })
})
