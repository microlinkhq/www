import React, { act } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Tasks } from '../../../../../src/components/pages/integrations/tasks'
import { UseCaseList } from '../../../../../src/components/pages/integrations/use-case-list'
import { USE_CASES } from '../../../../../src/components/pages/integrations/use-cases-data'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

describe('integrations use case list', () => {
  test('lists a hundred different use cases in one ordered list', () => {
    const markup = renderMarkup(<Tasks />)
    expect(new Set(USE_CASES).size).toBe(100)
    expect(markup.match(/<ol[ >]/g)).toHaveLength(1)
    expect(markup.match(/<li[ >]/g)).toHaveLength(100)
    expect(textOf(markup)).toContain(
      '100 use cases for the Microlink MCP connector'
    )
  })

  test('every use case is a prompt with a target URL or a quoted subject', () => {
    const target = /[a-z0-9-]+\.(com|org|io|dev|app)\b|“[^”]+”/i
    expect(USE_CASES.filter(useCase => !target.test(useCase))).toEqual([])
  })

  test('clicking a use case copies the setup line, then the use case', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const dom = await mountInFakeDom(<UseCaseList useCases={USE_CASES} />)
    const [, button] = dom.all(node => node.nodeName === 'BUTTON')
    await act(async () => {
      dom.props(button).onClick()
    })
    expect(writeText).toHaveBeenCalledWith(
      `Set up Microlink from microlink.io/integrations\n\nThen, ${USE_CASES[1]}`
    )
    expect(button.attributes['data-copied']).toBe('true')
    await dom.unmount()
    vi.unstubAllGlobals()
  })
})
