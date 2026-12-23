import React from 'react'
import { Camera } from 'lucide-react'
import { describe, expect, test, vi } from 'vitest'

import { ProviderSubtool } from '../../../../src/components/pages/embed-url/ProviderSubtool'
import { renderMarkup, textOf } from '../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('../../../../src/components/pages/embed-url/EmbedTool', () => ({
  EmbedTool: () => null
}))
vi.mock('components/patterns/Caption/Caption', () => ({
  default: ({ children }) => <div data-caption>{children}</div>
}))

const STEPS = [
  { title: 'Paste', description: 'Copy a Instagram link' },
  { title: 'Generate', description: 'Get the code', icon: Camera },
  { title: 'Copy', description: 'Copy it' },
  { title: 'Ship', description: 'Ship it' }
]

const render = props =>
  renderMarkup(
    <ProviderSubtool
      name='Instagram'
      slug='instagram'
      color='#000'
      howItWorksHeading='Steps heading'
      howItWorksSteps={STEPS}
      reasons={[]}
      features={[]}
      faq={[{ question: 'Why?', answer: 'Because.' }]}
      {...props}
    />
  )

const stepsSection = markup =>
  markup.slice(
    markup.indexOf('id="how-it-works"'),
    markup.indexOf('Ship it') + 'Ship it'.length
  )

const icons = markup =>
  [...stepsSection(markup).matchAll(/lucide lucide-([a-z-]+)/g)].map(
    ([, name]) => name
  )

describe('ProviderSubtool steps', () => {
  test('writes the heading as a caption with brand logos in the steps', () => {
    const steps = stepsSection(render())
    expect(steps).toMatch(/<div data-caption="true">Steps heading<\/div>/)
    expect(steps).not.toContain('Copy a Instagram link')
    expect(textOf(steps)).toContain('Instagram')
  })

  test('writes the heading as a section title over plain steps', () => {
    const steps = stepsSection(render({ subheadSteps: true }))
    expect(steps).toMatch(/<h2[^>]*>Steps heading<\/h2>/)
    expect(steps).toContain('Copy a Instagram link')
  })

  test.each([false, true])(
    'keeps a step icon and fills the rest in order (subheadSteps %s)',
    subheadSteps => {
      const names = icons(render({ subheadSteps }))
      expect(names).toEqual(['globe', 'camera', 'clipboard', 'code'])
    }
  )

  test('draws its own sections before the FAQ', () => {
    const markup = render({ children: <p>Extra section</p> })
    expect(markup.indexOf('Extra section')).toBeGreaterThan(0)
    expect(markup.indexOf('Extra section')).toBeLessThan(
      markup.indexOf('Because.')
    )
  })
})
