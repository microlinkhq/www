import React, { act } from 'react'
import { ServerStyleSheet } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import { Tasks } from '../../../../../src/components/pages/integrations/tasks'
import { UseCaseList } from '../../../../../src/components/pages/integrations/use-case-list'
import { USE_CASES } from '../../../../../src/components/pages/integrations/use-cases-data'
import { breakpoints } from 'theme'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

describe('integrations use case list', () => {
  test('lists a hundred different use cases in one ordered list', () => {
    const markup = renderMarkup(<Tasks />)
    expect(new Set(USE_CASES.map(({ text }) => text)).size).toBe(100)
    expect(markup.match(/<ol[ >]/g)).toHaveLength(1)
    expect(markup.match(/<li[ >]/g)).toHaveLength(100)
    expect(textOf(markup)).toContain(
      '100 use cases for the Microlink MCP connector'
    )
  })

  test('every use case is a prompt with a target URL or a quoted subject', () => {
    const target = /[a-z0-9-]+\.(com|org|io|dev|app)\b|“[^”]+”/i
    expect(USE_CASES.filter(({ text }) => !target.test(text))).toEqual([])
  })

  test('each use case links to its guide, named after the task', () => {
    const markup = renderMarkup(<UseCaseList useCases={USE_CASES} />)
    const hrefs = Array.from(
      markup.matchAll(/<a[^>]*href="([^"]+)"/g),
      ([, href]) => href
    )
    expect(hrefs).toEqual(USE_CASES.map(({ href }) => href))
    expect(textOf(markup)).toContain(`Guide: ${USE_CASES[0].text}`)
    expect(markup).not.toContain('target="_blank"')
  })

  test('clicking a use case copies the setup line, then the use case', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const dom = await mountInFakeDom(<UseCaseList useCases={USE_CASES} />)
    try {
      const [, button] = dom.all(node => node.nodeName === 'BUTTON')
      await act(async () => {
        dom.props(button).onClick()
      })
      expect(writeText).toHaveBeenCalledWith(
        `Set up Microlink from microlink.io/integrations\n\nThen, ${USE_CASES[1].text}`
      )
      expect(button.attributes['data-copied']).toBe('true')
      expect(dom.text()).toContain(`Copied: ${USE_CASES[1].text}`)
    } finally {
      await dom.unmount()
      vi.unstubAllGlobals()
    }
  })

  test('the second column starts at the midpoint, and a touch screen shows the icon', () => {
    const sheet = new ServerStyleSheet()
    renderMarkup(
      sheet.collectStyles(
        <UseCaseList useCases={[{ text: 'One case', href: '/pdf' }]} />
      )
    )
    const css = sheet.getStyleTags().replace(/\s/g, '')
    sheet.seal()
    const marker = `nth-child(${USE_CASES.length / 2 + 1})`
    const at = css.indexOf(marker)
    expect(css.slice(Math.max(0, at - 80), at)).toContain(
      `min-width:${breakpoints[1]}`
    )
    expect(css.slice(at, at + 40)).toContain('break-before:column')
    const hover = css.indexOf('@media(hover:none)')
    expect(css.slice(hover, hover + 80)).toContain('opacity:1')
  })
})
