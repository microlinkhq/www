import { createElement } from 'react'
import { afterEach, describe, expect, onTestFinished, test, vi } from 'vitest'

import { Hero as ContactExtractor } from '../../../../../src/components/patterns/ContactExtractor/hero'
import { EMAIL_TOOL } from '../../../../../src/components/pages/email-extractor/shared'
import { PHONE_TOOL } from '../../../../../src/components/pages/phone-number-extractor/shared'
import { Hero as DesignMd } from '../../../../../src/components/pages/design-md/hero'
import { Hero as ImageExtractor } from '../../../../../src/components/pages/image-extractor/hero'
import { Hero as LinkedIn } from '../../../../../src/components/pages/linkedin-post-inspector/hero'
import { Hero as SharingDebugger } from '../../../../../src/components/pages/sharing-debugger/hero'
import { Hero as Sitemap } from '../../../../../src/components/pages/sitemap/hero'
import { Hero as Tweet } from '../../../../../src/components/pages/tweet-screenshot/hero'
import { Hero as VideoDownloader } from '../../../../../src/components/pages/video-downloader/hero'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { stylesOf } from '../../../../utils/styles-of'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [{}, () => {}]
}))
vi.mock('components/hook/use-referrer-policy', () => ({
  useReferrerPolicy: () => {}
}))
vi.mock('components/patterns/FetchProvider', () => ({
  default: ({ children }) =>
    children({ status: 'fetched', doFetch () {}, data: null, error: null })
}))
vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('components/pages/design-md/results', () => ({ Results: () => null }))
vi.mock(
  '../../../../../src/components/pages/sharing-debugger/hero/platform-tabs',
  () => ({ PlatformTabs: () => null })
)
vi.mock(
  '../../../../../src/components/pages/sharing-debugger/hero/preview-grid',
  () => ({ PreviewGrid: () => null })
)
vi.mock('components/pages/sharing-debugger/metatags', () => ({
  Metatags: () => null
}))

const EmailExtractor = () =>
  createElement(ContactExtractor, { tool: EMAIL_TOOL })
const PhoneExtractor = () =>
  createElement(ContactExtractor, { tool: PHONE_TOOL })

const FORMS = [
  [VideoDownloader, 'video-url', 'Video link', 'Find video'],
  [ImageExtractor, 'image-extractor-url', 'Page link', 'Get images'],
  [EmailExtractor, 'email-extractor-url', 'Page link', 'Extract'],
  [PhoneExtractor, 'phone-number-extractor-url', 'Page link', 'Extract'],
  [Tweet, 'post-url', 'Post link', 'Capture'],
  [LinkedIn, 'inspect-url', 'URL', 'Inspect'],
  [Sitemap, 'sitemap-url', 'Site URL', 'List pages'],
  [DesignMd, 'design-md-url', 'Domain', 'Generate'],
  [SharingDebugger, 'sharing-debugger-url', 'URL', 'Preview']
]

const INVALID = 'not a url'

describe.each(FORMS)('URL form %#', (Hero, id, label, action) => {
  let page

  const mount = async () => {
    page = await mountInFakeDom(createElement(Hero), {
      window: {
        location: { search: '' },
        getComputedStyle: () => ({ 'font-size': '16px' }),
        matchMedia: () => ({ matches: false })
      }
    })
  }
  const field = () => page.all(node => node.attributes.id === id)[0]
  const form = () => page.all(node => node.nodeName === 'FORM')[0]
  const submit = async text => {
    await page.type(field(), text)
    await page.run(() =>
      page.props(form()).onSubmit({
        preventDefault () {},
        currentTarget: { elements: { url: { focus () {} } } }
      })
    )
  }
  const errorNode = () =>
    page.all(
      node =>
        node.nodeName === 'P' &&
        /URL|link|domain|site|post/i.test(node.textContent)
    )[0]

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })

  test('asks for one URL and submits it', async () => {
    await mount()
    const props = page.props(field())
    expect(props).toMatchObject({
      autoCapitalize: 'none',
      autoComplete: 'url',
      autoCorrect: 'off',
      inputMode: 'url',
      name: 'url',
      spellCheck: false,
      type: 'text',
      'aria-invalid': false
    })
    expect(props['aria-describedby']).toBeUndefined()
    expect(page.all(node => node.attributes.role === 'alert')).toEqual([])
    expect(
      page.all(node => node.nodeName === 'LABEL')[0].textContent
    ).toContain(label)
    const button = page.all(
      node => node.nodeName === 'BUTTON' && node.attributes.type === 'submit'
    )[0]
    expect(button.textContent).toContain(action)
    expect(page.document.activeElement).toBe(field())
  })

  test('leaves the field on Escape when the tool restores its URL', async () => {
    await mount()
    const target = { value: '', blur: vi.fn() }
    await page.run(() =>
      page
        .props(field())
        .onKeyDown({ key: 'Escape', target, preventDefault () {} })
    )
    expect(target.blur).toHaveBeenCalledTimes(Hero === SharingDebugger ? 0 : 1)
    expect(typeof page.props(field()).onBlur).toBe(
      Hero === SharingDebugger ? 'undefined' : 'function'
    )
  })

  test('lays the form out for its page', async () => {
    await mount()
    const fills = Hero === SharingDebugger ? undefined : '100%'
    const parentOf = child =>
      page.all(node => node.childNodes.includes(child))[0]
    const widthOf = node => stylesOf(page.props(node).css).width
    const [button] = page.all(
      node => node.nodeName === 'BUTTON' && node.attributes.type === 'submit'
    )

    expect(widthOf(parentOf(form()))).toBe(fills)
    expect(widthOf(form())).toBe(fills)
    expect(widthOf(form().childNodes[0])).toBe(fills)
    expect(widthOf(button)).toBe(fills)
  })

  test('announces its error on a bad URL', async () => {
    await mount()
    await submit(INVALID)
    expect(page.props(field())['aria-invalid']).toBe(true)
    const message = errorNode()
    expect(message.textContent).not.toBe('')
    expect(message.attributes.role).toBe('alert')
    expect(message.attributes.id).toBe(`${id}-error`)
    expect(page.props(field())['aria-describedby']).toBe(`${id}-error`)
  })
})

test('the DESIGN.md form offers a color scheme before its button', async () => {
  const page = await mountInFakeDom(createElement(DesignMd), {
    window: { location: { search: '' } }
  })
  onTestFinished(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })
  const [form] = page.all(node => node.nodeName === 'FORM')
  const labels = form.childNodes.map(node => node.textContent)

  expect(labels.findIndex(text => /light.*dark/i.test(text))).toBe(1)
  expect(labels.at(-1)).toContain('Generate')
})
