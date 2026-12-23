import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { ApiDocsCard } from '../../../../../../src/components/patterns/Tools/marketing/ApiDocsCard'
import { ToolHero } from '../../../../../../src/components/patterns/Tools/marketing/hero'
import { HowItWorks } from '../../../../../../src/components/patterns/Tools/marketing/how-it-works'
import { UseCases } from '../../../../../../src/components/patterns/Tools/marketing/use-cases'
import { layout } from '../../../../../../src/theme'
import { mountInFakeDom } from '../../../../../utils/fake-dom'
import { renderMarkup } from '../../../../../utils/render-markup'
import { stylesOf } from '../../../../../utils/styles-of'

describe('shared marketing sections', () => {
  let page

  const mount = async element => {
    page = await mountInFakeDom(element)
  }
  const nodeWith = (name, text) =>
    page.all(node => node.nodeName === name && node.textContent === text)[0]
  const styles = node => stylesOf(page.props(node).css)

  afterEach(async () => {
    await page?.unmount()
    page = undefined
    vi.unstubAllGlobals()
  })

  test('HowItWorks writes its title as the section heading', () => {
    expect(
      renderMarkup(<HowItWorks title='How it works' steps={[]} />)
    ).toMatch(/<h2[^>]*>How it works<\/h2>/)
  })

  test('ToolHero keeps the title and caption as wide as the page', async () => {
    await mount(<ToolHero title='Title' caption='Caption' />)
    expect(styles(nodeWith('H1', 'Title')).maxWidth).toBe(layout.large)
    expect(styles(nodeWith('H3', 'Caption')).maxWidth).toBe(layout.large)
  })

  test('ToolHero takes its own title and caption widths', async () => {
    await mount(
      <ToolHero
        title='Title'
        caption='Caption'
        titleMaxWidth='100%'
        captionMaxWidth='90%'
      />
    )
    expect(styles(nodeWith('H1', 'Title')).maxWidth).toBe('100%')
    expect(styles(nodeWith('H3', 'Caption')).maxWidth).toBe('90%')
  })

  test('UseCases pads its caption when asked to', async () => {
    await mount(
      <UseCases title='Uses' caption='Lead' captionPx={3} useCases={[]} />
    )
    expect(styles(nodeWith('H3', 'Lead')).paddingLeft).toBeDefined()
  })

  test('ApiDocsCard links to the guide as Getting started', () => {
    expect(
      renderMarkup(<ApiDocsCard title='API' description='Read' />)
    ).toContain('Getting started')
  })

  test('ApiDocsCard sizes its link when asked to', async () => {
    await mount(<ApiDocsCard title='API' description='Read' linkFontSize={3} />)
    const sized = page.all(
      node =>
        typeof page.props(node).css === 'function' &&
        node.textContent.trim() === 'Getting started' &&
        styles(node).fontSize
    )
    expect(sized).toHaveLength(1)
  })
})
