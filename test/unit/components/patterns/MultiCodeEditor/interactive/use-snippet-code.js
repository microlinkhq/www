import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useSnippetCode } from '../../../../../../src/components/patterns/MultiCodeEditor/interactive/use-snippet-code'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

const URL = 'https://example.com'

describe('useSnippetCode', () => {
  let root
  let code

  const Probe = props => {
    code = useSnippetCode(props)
    return null
  }

  const render = props =>
    act(async () => root.render(createElement(Probe, props)))

  beforeEach(() => {
    root = createHeadlessRoot()
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  })

  test('follows the snippet', async () => {
    await render({ url: URL, snippet: 'first' })
    expect(code).toBe('first')
    await render({ url: URL, snippet: 'second' })
    expect(code).toBe('second')
  })

  test('ignores a new snippet without a url', async () => {
    await render({ url: URL, snippet: 'first' })
    await render({ snippet: '' })
    expect(code).toBe('first')
  })
})
