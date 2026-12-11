import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Chunks } from '../../../../../src/components/pages/markdown/chunks'
import { CHUNK_EXAMPLE } from '../../../../../src/components/pages/markdown/chunk-example'
import { CHUNK_FACTS } from '../../../../../src/components/pages/markdown/content'
import { headingsOf } from '../../../../utils/headings'
import { renderMarkup } from '../../../../utils/render-markup'

const withCompiledCssProp = vi.hoisted(() => async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})

vi.mock('components/elements/Box', withCompiledCssProp)
vi.mock('components/elements/Flex', withCompiledCssProp)
vi.mock('components/elements/Text', withCompiledCssProp)
vi.mock('components/patterns/Caption/Caption', withCompiledCssProp)

const render = element => renderMarkup(element, { url: '/markdown' })
const countOf = (markup, pattern) => (markup.match(pattern) || []).length

describe('markdown chunks section', () => {
  test('chunks shows the saved chunks of the example URL', () => {
    const markup = render(<Chunks />)
    expect(headingsOf(markup)[0]).toEqual({
      level: 2,
      text: 'Chunks for RAG,ready to embed.'
    })
    expect(markup).toContain('docs.stripe.com/api')
    expect(markup).not.toContain('https://docs.stripe.com/api<')
    expect(markup).toContain(
      `${CHUNK_EXAMPLE.chunks.length} of ${CHUNK_EXAMPLE.total} chunks`
    )
    for (const { tokens } of CHUNK_EXAMPLE.chunks) {
      expect(markup).toContain(`${tokens} tokens`)
    }
    const headingless = CHUNK_EXAMPLE.chunks.filter(
      ({ headings }) => !headings.length
    )
    expect(headingless.length).toBeGreaterThan(0)
    expect(countOf(markup, />Before the first heading</g)).toBe(
      headingless.length
    )
    const headingPaths = CHUNK_EXAMPLE.chunks
      .filter(({ headings }) => headings.length)
      .map(({ headings }) => headings.join(' › '))
    for (const headingPath of headingPaths) {
      expect(headingPath).not.toBe('')
      expect(markup).toContain(`>${headingPath}</span>`)
    }
    expect(countOf(markup, /<li\b/g)).toBe(
      CHUNK_FACTS.length + CHUNK_EXAMPLE.chunks.length
    )
    expect(countOf(markup, /<pre\b/g)).toBe(CHUNK_EXAMPLE.chunks.length)
    expect(markup).toContain('cut to 4 lines per chunk')
    for (const fact of CHUNK_FACTS) {
      expect(markup).toContain(`>${fact}</li>`)
    }
  })
})
