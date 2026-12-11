import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { SOURCES } from '../../../../../src/components/pages/markdown/content'
import { Sources } from '../../../../../src/components/pages/markdown/sources'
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

describe('markdown sources section', () => {
  test('sources shows one linked card per format', () => {
    const markup = render(<Sources />)
    expect(headingsOf(markup).map(({ text }) => text)).toEqual([
      'PDF, Office and YouTube to Markdown,one request.',
      ...SOURCES.map(({ title }) => title)
    ])
    for (const { href } of SOURCES) {
      expect(markup).toContain(`href="${href}"`)
    }
    const files = SOURCES.filter(({ icon }) => icon !== 'youtube')
    expect(countOf(markup, /viewBox="0 0 40 40"/g)).toBe(files.length)
    for (const { icon } of files) {
      expect(markup).toContain(`aria-label="${icon.toUpperCase()} file"`)
    }
    expect(countOf(markup, /lucide-captions/g)).toBe(
      SOURCES.length - files.length
    )
  })
})
