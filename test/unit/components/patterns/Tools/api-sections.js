import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { HtmlToImageApi } from '../../../../../src/components/pages/html-to-image/api'
import { VideoApi } from '../../../../../src/components/pages/video-downloader/api'
import { ToolApi } from '../../../../../src/components/patterns/Tools/ToolApi'
import { layout, space } from '../../../../../src/theme'
import { renderStyles, rulesOf } from '../../../../utils/render-styles'

vi.mock('components/patterns/Tools/ToolApi', () =>
  import('../../../../../src/components/patterns/Tools/ToolApi.js?css-prop')
)
vi.mock('components/elements/Subhead', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock('components/elements/Box', async importOriginal => {
  const { compileCssProp } = await import('../../../../utils/compile-css-prop')
  return compileCssProp(await importOriginal())
})
vi.mock(
  'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive',
  () => ({ default: () => null })
)

const render = element => {
  const { html, css } = renderStyles(element)
  const rules = attribute => rulesOf({ html, css }, attribute)
  const [, titleClasses = ''] = html.match(/<h2[^>]*class="([^"]*)"/) ?? []
  const title = titleClasses
    .split(' ')
    .map(name => css.match(new RegExp(`\\.${name}\\{[^}]*\\}`))?.[0])
    .join('')
  return { section: rules('id="api"'), title }
}

const TITLE_GUTTER = `padding-left:${space[3]}`

describe('the API section of a tool', () => {
  test('is narrow and pads its title on phones by default', () => {
    const { section, title } = render(
      <ToolApi title='T' caption='C' mqlCode={{}} docsHref='/docs' />
    )
    expect(section).toContain(`max-width:${layout.small}`)
    expect(title).toContain(TITLE_GUTTER)
  })

  test('is wider on HTML to image, with an unpadded title', () => {
    const { section, title } = render(<HtmlToImageApi />)
    expect(section).toContain(`max-width:${layout.normal}`)
    expect(title).not.toContain(TITLE_GUTTER)
  })

  test('leaves the video downloader title unpadded', () => {
    const { section, title } = render(<VideoApi />)
    expect(section).toContain(`max-width:${layout.small}`)
    expect(title).not.toContain(TITLE_GUTTER)
  })
})
