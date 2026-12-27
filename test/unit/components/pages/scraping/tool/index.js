import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import { mqlCode } from 'helpers/mql-code'
import { KINDS, scrapeQuery } from 'helpers/scrape-page'
import { ScrapeTool } from '../../../../../../src/components/pages/scraping/tool'
import { EXAMPLE_RESULT } from '../../../../../../src/components/pages/scraping/tool/example'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

vi.mock(
  '../../../../../../src/components/pages/scraping/tool/use-scrape-tool',
  () => ({ useScrapeTool: () => globalThis.__tool })
)
vi.mock(
  'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive',
  () => ({
    default: ({ mqlCode }) => {
      globalThis.__calls.push(mqlCode)
      return null
    }
  })
)
vi.mock('components/elements/Input/InputIcon', () => ({
  default: {
    Microlink: ({ url }) => {
      globalThis.__icons.push(url)
      return null
    }
  }
}))
vi.mock('components/patterns/ApiError/ToolError', () => ({
  ToolError: () => 'It failed'
}))
vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('helpers/save-blob', () => ({
  saveBlob: (...args) => globalThis.__saveBlob(...args)
}))
vi.mock('components/hook/use-clipboard', () => ({
  useClipboard: () => [() => null, globalThis.__toClipboard]
}))

const PAGE = 'https://example.com/contact'
const RESULT = {
  emails: ['a@example.com'],
  phones: [],
  links: ['https://example.com/?a=1,2', 'https://example.com/about'],
  images: [
    {
      url: 'https://example.com/a.png',
      type: 'png',
      width: 40,
      height: 30,
      size: 900,
      size_pretty: '900 B'
    }
  ],
  metadata: [{ field: 'title', value: 'Contact us' }],
  countries: [],
  pageUrl: PAGE
}

let page

const mount = async state => {
  const noop = () => {}
  vi.stubGlobal('__calls', [])
  vi.stubGlobal('__icons', [])
  vi.stubGlobal('__tool', {
    kinds: KINDS,
    countries: [],
    inputUrl: PAGE,
    result: RESULT,
    showsExample: false,
    waitingUrl: '',
    request: { url: PAGE, countries: [] },
    handleKind: vi.fn(),
    handleSubmit: noop,
    handleChange: noop,
    handleKeyDown: noop,
    handleCountries: noop,
    ...state
  })
  page = await mountInFakeDom(createElement(ScrapeTool), {
    window: {
      location: { search: '' },
      getComputedStyle: () => ({ 'font-size': '16px' }),
      matchMedia: () => ({ matches: false })
    }
  })
}
const nodes = role => page.all(node => node.attributes?.role === role)
const press = text =>
  page.run(() =>
    page
      .props(
        page.all(
          node => node.nodeName === 'BUTTON' && node.textContent.includes(text)
        )[0]
      )
      .onClick({})
  )

beforeEach(() => {
  vi.stubGlobal('__saveBlob', vi.fn())
  vi.stubGlobal('__toClipboard', vi.fn())
})

afterEach(async () => {
  await page.unmount()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('scraping tool', () => {
  test('labels the example', async () => {
    await mount({ result: EXAMPLE_RESULT, showsExample: true })
    expect(page.text()).toContain('Example: eff.org')
    expect(nodes('status')[0].textContent).toBe('')
  })

  test('has a tab with its count for each chosen kind', async () => {
    await mount({ kinds: ['emails', 'phones', 'links'] })
    expect(nodes('tab').map(tab => tab.textContent)).toEqual([
      'Emails 1',
      'Phones 0',
      'Links 2'
    ])
    expect(nodes('status')[0].textContent).toBe(
      'Found on example.com: 1 email, 0 phone numbers, 2 links.'
    )
    expect(page.text()).not.toContain('Example:')
  })

  test('opens a tab, and falls back to the first when its kind is removed', async () => {
    const panel = () =>
      nodes('tabpanel')
        .filter(({ attributes }) => attributes.hidden === undefined)
        .map(({ textContent }) => textContent)
    await mount({ kinds: ['emails', 'links'] })
    expect(nodes('tabpanel')).toHaveLength(2)
    expect(panel()).toEqual([expect.stringContaining('a@example.com')])
    expect(page.text()).not.toContain('https://example.com/about')
    await press('Links 2')
    expect(panel()).toEqual([
      expect.stringContaining('https://example.com/about')
    ])
    expect(page.text()).not.toContain('a@example.com')
    globalThis.__tool = { ...globalThis.__tool, kinds: ['emails'] }
    await page.rerender(createElement(ScrapeTool))
    expect(panel()).toEqual([expect.stringContaining('a@example.com')])
    await page.unmount()

    await mount({ kinds: ['links'] })
    globalThis.__tool = { ...globalThis.__tool, kinds: ['emails', 'links'] }
    await page.rerender(createElement(ScrapeTool))
    expect(panel()).toEqual([
      expect.stringContaining('https://example.com/about')
    ])
  })

  test('checks the chosen kinds and toggles the one pressed', async () => {
    const boxes = () =>
      page.all(node => node.attributes?.type === 'checkbox').map(page.props)
    await mount({ kinds: ['links'] })
    expect(
      boxes()
        .filter(({ checked }) => checked)
        .map(({ value }) => value)
    ).toEqual(['links'])
    boxes()
      .find(({ value }) => value === 'images')
      .onChange()
    expect(globalThis.__tool.handleKind).toHaveBeenCalledWith('images')
  })

  test.each([
    [' example.com ', 'https://example.com'],
    ['  ', undefined]
  ])('the field with "%s" shows the icon of %s', async (inputUrl, url) => {
    await mount({ inputUrl })
    expect(globalThis.__icons.at(-1)).toBe(url)
  })

  test('says a page is being read', async () => {
    await mount({ result: null, isLoading: true })
    expect(page.text()).toContain('Reading the page')
    expect(nodes('tab')).toEqual([])
  })

  test.each([
    [[], 'Choose a phone country and extract again'],
    [['ES'], 'valid in the countries you chose']
  ])('says why there is no phone with countries %s', async (countries, why) => {
    await mount({ kinds: ['phones'], result: { ...RESULT, countries } })
    expect(page.text()).toContain(why)
    expect(page.text()).not.toContain('Download CSV')
  })

  test('shows the call for the chosen kinds of the page on screen', async () => {
    await mount({
      kinds: ['links', 'metadata'],
      request: { url: PAGE, countries: ['ES'] }
    })
    expect(globalThis.__calls.at(-1)).toEqual({
      url: PAGE,
      ...scrapeQuery(['links', 'metadata'], ['ES']),
      sdkMethod: 'metadata'
    })
  })

  test.each([
    [KINDS, 'const data = await microlink.metadata('],
    [['emails', 'metadata'], 'const data = await microlink.metadata('],
    [['links', 'images'], 'const { links, images } = await microlink.extract(']
  ])(
    'the JavaScript call returns every chosen kind: %s',
    async (kinds, call) => {
      await mount({ kinds })
      const { url, ...options } = globalThis.__calls.at(-1)
      const { JavaScript } = mqlCode(url, options)
      expect(JavaScript).toContain(call)
      for (const kind of kinds.filter(kind => kind !== 'metadata')) {
        expect(JavaScript).toContain(kind)
      }
    }
  )

  test('asks for a country only when phones are chosen', async () => {
    const pickers = () => page.all(node => node.attributes['aria-haspopup'])
    await mount({ kinds: ['emails'] })
    expect(pickers()).toEqual([])
    await page.unmount()
    await mount({ kinds: ['phones'] })
    expect(pickers()).toHaveLength(1)
    expect(page.text()).toMatch(/Choose a phone country/)
  })

  test('copies and saves the list on screen', async () => {
    await mount({ kinds: ['links'] })
    await press('Copy all')
    await press('Download CSV')
    expect(globalThis.__toClipboard.mock.calls[0][0].copy).toBe(
      RESULT.links.join('\n')
    )
    const [[blob, name]] = globalThis.__saveBlob.mock.calls
    expect(name).toBe('example.com-links.csv')
    expect(await blob.text()).toBe(
      'link\r\n"https://example.com/?a=1,2"\r\nhttps://example.com/about\r\n'
    )
    expect(JSON.stringify(trackEvent.mock.calls)).not.toContain('example.com')
    expect(page.text()).not.toContain('Save the files')
    expect(page.all(node => node.nodeName === 'IMG')).toEqual([])
    expect(
      page.all(node => node.nodeName === 'SPAN' && node.textContent === '')
    ).toEqual([])
  })

  test('describes each image', async () => {
    await mount({ kinds: ['images'] })
    expect(page.text()).toContain(
      `${RESULT.images[0].url}PNG · 40 × 30 · 900 B`
    )
    expect(
      page.all(node => node.nodeName === 'IMG').map(page.props)
    ).toMatchObject([{ src: RESULT.images[0].url, alt: '' }])
    expect(
      page
        .all(node => node.nodeName === 'A')
        .map(page.props)
        .map(({ href }) => href)
    ).toContain(
      `/tools/image-extractor?url=${encodeURIComponent(RESULT.pageUrl)}`
    )
    await press('Download CSV')
    const [[blob]] = globalThis.__saveBlob.mock.calls
    expect(await blob.text()).toBe(
      'url,type,width,height,size\r\nhttps://example.com/a.png,png,40,30,900\r\n'
    )
  })

  test('leaves out what is not known about an image', async () => {
    const url = 'https://example.com/a'
    await mount({ kinds: ['images'], result: { ...RESULT, images: [{ url }] } })
    expect(page.text()).toMatch(/example\.com\/a(?! ·|undefined| ×)/)
    expect(page.text()).not.toMatch(/undefined|×|·/)
  })

  test('names an image inside the page instead of printing its data', async () => {
    const url = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='
    await mount({
      kinds: ['images'],
      result: { ...RESULT, images: [{ url, type: 'gif' }] }
    })
    expect(page.text()).toContain('Image inside the page')
    expect(page.text()).not.toContain(url)
    await press('Copy all')
    expect(globalThis.__toClipboard.mock.calls[0][0].copy).toBe(url)
  })

  test('copies the metadata as JSON', async () => {
    await mount({ kinds: ['metadata'] })
    expect(page.text()).toContain('titleContact us')
    expect(page.text()).not.toContain('Download CSV')
    await press('Copy JSON')
    expect(JSON.parse(globalThis.__toClipboard.mock.calls[0][0].copy)).toEqual({
      title: 'Contact us'
    })
  })

  test('says what to do with nothing chosen, a waiting link or an error', async () => {
    await mount({ kinds: [] })
    expect(page.text()).toContain('Choose what to get.')
    expect(nodes('status')[0].textContent).toBe('')
    expect(globalThis.__calls).toEqual([])
    await page.unmount()
    await mount({ kinds: [], result: null, waitingUrl: PAGE })
    expect(page.text()).not.toContain('Press Extract')
    await page.unmount()
    await mount({ result: null, waitingUrl: PAGE })
    expect(page.text()).toContain('Press Extract to read example.com.')
    await page.unmount()
    await mount({ result: null, error: { message: 'why' } })
    expect(page.text()).toContain('It failed')
  })
})
