import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { BrowserDetails } from '../../../../../src/components/patterns/BrowserToolbar/BrowserDetails'
import { CodeSnippets } from '../../../../../src/components/patterns/BrowserToolbar/CodeSnippets'
import { PreviewBrowser } from '../../../../../src/components/patterns/BrowserToolbar/PreviewBrowser'
import {
  DOCK_CLEARANCE,
  TOOLBAR_HEIGHT
} from '../../../../../src/components/patterns/BrowserToolbar/chrome'
import { ancestorsOf, styledTree } from '../../../../utils/styled-tree'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [{}, () => {}]
}))

const browser = styledTree(
  <PreviewBrowser
    data={{ url: 'https://saved.example/' }}
    savedUrl='https://saved.example/'
    isLoading={false}
    onSubmit={() => {}}
    product='embed'
  >
    <div id='preview'>preview</div>
  </PreviewBrowser>
)
const PHONE_ONLY = 'max-width'
const back = browser.byLabel('Go back')
const input = browser.byLabel('Browser address bar')
const reload = browser.byLabel('Reload')
const preview = browser.find(node => node.attributes.id === 'preview')
const tabs = browser.find(node => node.attributes.role === 'tablist')
const header = ancestorsOf(input).find(node => ancestorsOf(back).includes(node))

describe('the browser of a product page', () => {
  test('back, the address, and reload come first, then the tabs and the page', () => {
    const order = [back, input, reload, tabs, preview].map(browser.indexOf)
    expect(order).not.toContain(-1)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(ancestorsOf(reload)).toContain(header)
    expect(ancestorsOf(tabs)).not.toContain(header)
  })

  test('the toolbar keeps back and forward on phones, in a column of their own', () => {
    expect(browser.styleOf(header)).toContain(
      'grid-template-columns:auto minmax(0, 1fr) auto'
    )
    const slot = back.parentNode.parentNode
    expect(browser.styleOf(slot)).toContain('display:flex')
    expect(browser.mediaStyleOf(slot, PHONE_ONLY)).toBe('')
  })

  test('the toolbar and the tabs are frosted, and the tabs float', () => {
    const dock = ancestorsOf(tabs).find(node =>
      browser.styleOf(node).includes('position:absolute')
    )
    expect(browser.styleOf(header)).toContain(`height:${TOOLBAR_HEIGHT}`)
    for (const bar of [header, dock]) {
      expect(browser.styleOf(bar)).toMatch(/backdrop-filter:[^;]*blur\(/)
    }
  })

  test('the page keeps clear of the floating tabs', () => {
    expect(browser.styleOf(preview.parentNode)).toContain(
      `padding-bottom:${DOCK_CLEARANCE}`
    )
  })

  test('the details keep clear of the floating tabs', () => {
    const details = styledTree(
      <BrowserDetails tabsId='t' activeTab='data' response='{}' />
    )
    const panel = details.find(node => node.attributes.role === 'tabpanel')
    expect(details.styleOf(panel)).toMatch(
      new RegExp(`padding-bottom:calc\\(\\d+px \\+ ${DOCK_CLEARANCE}\\)`)
    )
  })

  test('the language of a snippet stays above the floating tabs', () => {
    const snippets = styledTree(
      <CodeSnippets snippets={{ cURL: 'curl https://saved.example' }} />
    )
    const bar = ancestorsOf(snippets.byLabel('Code language')).find(node =>
      snippets.styleOf(node).includes('position:sticky')
    )
    expect(snippets.styleOf(bar)).toContain(`bottom:${DOCK_CLEARANCE}`)
  })
})
