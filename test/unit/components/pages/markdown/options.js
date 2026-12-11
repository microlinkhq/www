import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { OPTIONS } from '../../../../../src/components/pages/markdown/content'
import { Options } from '../../../../../src/components/pages/markdown/options'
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

describe('markdown options section', () => {
  test('options lists one row per option', () => {
    const markup = render(<Options />)
    expect(countOf(markup, /<th scope="row"/g)).toBe(OPTIONS.length)
    expect(markup).toContain(
      'With chunk on, the body is the list of chunks as JSON.'
    )
    for (const { name } of OPTIONS) {
      expect(markup).toContain(`<wbr/>${name}<wbr/>`)
    }
  })
})
