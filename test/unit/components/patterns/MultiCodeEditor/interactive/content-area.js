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

const VIEW_CASES = [
  ['code', JSON_RESPONSE],
  ['body', JSON_RESPONSE],
  ['body', TEXT_RESPONSE],
  ['headers', JSON_RESPONSE]
]

const renderView = (view, responseData, viewsId) =>
  renderMarkup(
    <ContentArea
      viewsId={viewsId}
      activeView={view}
      code=''
      setCode={() => {}}
      responseData={responseData}
      language='Node.js'
      codeSnippets={{}}
    />
  )

test.each(VIEW_CASES)(
  'the %s view renders the panel its tab controls',
  (view, responseData) => {
    expect(panelOf(renderView(view, responseData, 'editor'))).toEqual({
      id: `editor-tabpanel-${view}`,
      labelledBy: `editor-view-button-${view}`
    })
  }
)

test.each(VIEW_CASES)(
  'the %s view is a plain group when no tabs are shown',
  (view, responseData) => {
    const html = renderView(view, responseData, null)
    expect(html).toContain('role="group"')
    expect(html).not.toMatch(/tabpanel|aria-labelledby|view-button/)
  }
)
