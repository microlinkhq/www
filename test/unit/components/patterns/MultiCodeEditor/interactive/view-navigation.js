import React from 'react'
import { expect, test } from 'vitest'

import MultiCodeEditorInteractive from '../../../../../../src/components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import ContentArea from '../../../../../../src/components/patterns/MultiCodeEditor/interactive/content-area'
import ViewNavigation, {
  VIEWS
} from '../../../../../../src/components/patterns/MultiCodeEditor/interactive/view-navigation'
import { renderMarkup } from '../../../../../utils/render-markup'

const tabsOf = html =>
  [
    ...html.matchAll(
      /<button[^>]*id="([^"]+)"[^>]*role="tab"[^>]*aria-selected="(\w+)"[^>]*aria-controls="([^"]+)"[^>]*tabindex="(-?\d)"[^>]*>(.*?)<\/button>/g
    )
  ].map(([, id, selected, panel, tabindex, content]) => ({
    id,
    selected,
    panel,
    tabindex,
    label: content.replace(/<[^>]+>/g, ''),
    chevron: content.match(/lucide-chevron-(up|down)/)?.[1] ?? null
  }))

const renderNavigation = ({ activeView = 'body', isExpanded = false } = {}) =>
  renderMarkup(
    <ViewNavigation
      viewsId='editor'
      activeView={activeView}
      onViewClick={() => {}}
      isExpanded={isExpanded}
    />
  )

test('the response views are segmented tabs wired to the editor panels', () => {
  const html = renderNavigation()
  expect(html).toMatch(/role="tablist"[^>]*aria-label="Response view options"/)
  expect(tabsOf(html)).toEqual(
    VIEWS.map(({ value, label }) => ({
      id: `editor-view-button-${value}`,
      selected: String(value === 'body'),
      panel: `editor-tabpanel-${value}`,
      tabindex: value === 'body' ? '0' : '-1',
      label,
      chevron: value === 'body' ? 'down' : null
    }))
  )
})

test('the active view points its chevron at the next toggle', () => {
  const chevrons = isExpanded =>
    tabsOf(renderNavigation({ activeView: 'headers', isExpanded })).map(
      ({ chevron }) => chevron
    )
  expect(chevrons(false)).toEqual([null, null, 'down'])
  expect(chevrons(true)).toEqual([null, null, 'up'])
})

const RESPONSE = {
  body: new TextEncoder().encode('{}'),
  headers: { 'content-type': 'application/json' }
}

test('each editor on a page wires its tabs to its own panel', () => {
  const html = renderMarkup(
    <>
      {[0, 1].map(index => (
        <MultiCodeEditorInteractive
          key={index}
          mqlCode={{ url: 'https://example.com' }}
          defaultResponseData={RESPONSE}
        />
      ))}
    </>
  )
  const tabs = tabsOf(html)
  const panels = [
    ...html.matchAll(
      /role="tabpanel"[^>]*id="([^"]+)"[^>]*aria-labelledby="([^"]+)"/g
    )
  ].map(([, id, labelledBy]) => ({ id, labelledBy }))

  expect(tabs).toHaveLength(2 * VIEWS.length)
  expect(new Set(tabs.map(({ id }) => id)).size).toBe(tabs.length)
  expect(panels).toHaveLength(2)
  expect(panels[0].id).not.toBe(panels[1].id)
  panels.forEach((panel, index) => {
    const codeTab = tabs[index * VIEWS.length]
    expect(codeTab.panel).toBe(panel.id)
    expect(panel.labelledBy).toBe(codeTab.id)
  })
})

const panelOf = html => {
  const [, id, labelledBy] = html.match(
    /role="tabpanel"[^>]*id="([^"]+)"[^>]*aria-labelledby="([^"]+)"/
  )
  return { id, labelledBy }
}

test.each([
  ['code', RESPONSE],
  ['body', RESPONSE],
  ['body', { ...RESPONSE, headers: { 'content-type': 'text/plain' } }],
  ['headers', RESPONSE]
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
