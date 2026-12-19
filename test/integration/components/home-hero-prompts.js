import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import heroDemoRequests from '../../../src/components/pages/home/hero-demo-requests.js'
import { AGENT_TASK } from '../../../src/helpers/agent-prompt.js'
import { sourceHarness } from '../../utils/eval-source.mjs'

const { slice, evaluate: rawEvaluate } = sourceHarness(
  'src/components/pages/home/hero/constants.js'
)

const { source: composer, slice: composerSlice } = sourceHarness(
  'src/components/pages/home/hero/composer.js'
)

const { source: composerMarkup } = sourceHarness(
  'src/components/pages/home/hero/composer-html.js'
)

const { source: hero, slice: heroSlice } = sourceHarness(
  'src/components/pages/home/hero/index.js'
)

const evaluate = (code, name) => rawEvaluate(code, name, { heroDemoRequests })

const PROMPTS = evaluate(slice('const PROMPTS', 'const PARSE_RULES'), 'PROMPTS')
const parseLocal = evaluate(
  [
    slice('const PROMPTS', 'const PARSE_RULES'),
    slice('const PARSE_RULES', 'const DEFAULT_URLS')
  ].join('\n'),
  'parseLocal'
)

const derived = name =>
  evaluate(
    [
      "const SEARCH_EXAMPLE = { query: 'query' }",
      "const MAPS_EXAMPLE = { query: 'places' }",
      'const { demoKey, SNAPSHOT_DEMOS } = heroDemoRequests',
      slice('const PROMPTS', 'const PARSE_RULES'),
      slice('const DEFAULT_URLS', 'const assertProductParity'),
      slice('const promptFor', 'const VERT_BORDER_ACTIVE')
    ].join('\n'),
    name
  )

const CYCLE = derived('CYCLE')

const MAPS = evaluate(
  [
    'const { AMAZON_PRODUCT_RULES, FN_SNIPPET, REQUEST_OPTS, SITEMAP_RULES } = heroDemoRequests',
    slice('const INSTALL_COMMENT', 'const PROMPTS')
  ].join('\n'),
  '({ REQUEST_OPTS, CODE_TAB })'
)

describe('home hero prompts', () => {
  test('per-vertical maps stay key-synced with PROMPTS', () => {
    const keys = Object.keys(PROMPTS).sort()
    expect(Object.keys(MAPS.REQUEST_OPTS).sort()).toEqual(keys)
    expect(Object.keys(MAPS.CODE_TAB).sort()).toEqual(keys)
    expect(Object.keys(AGENT_TASK).sort()).toEqual(
      keys.filter(key => key !== 'search')
    )
  })

  test('every product prompt parses back to its vertical', () => {
    for (const [vertical, prompt] of Object.entries(PROMPTS)) {
      expect({ prompt, vertical: parseLocal(prompt).vertical }).toEqual({
        prompt,
        vertical
      })
    }
  })

  test('every typing-cycle sentence parses to the intended vertical', () => {
    const want = [
      'markdown',
      'screenshot',
      'metadata',
      'brand',
      'markdown',
      'extract',
      'metadata',
      'pdf',
      'markdown',
      'search'
    ]
    expect(want).toHaveLength(CYCLE.length)
    CYCLE.forEach((text, i) => {
      expect(parseLocal(text).vertical).toBe(want[i])
    })
  })

  test.each([
    'get brand of stripe.com',
    'brand colors of linear.app',
    'design system of vercel.com',
    'designsystem of vercel.com',
    'color palette of github.com',
    'colour palette of github.com',
    'what font does notion.so use',
    'what fonts does notion.so use',
    'typography of stripe.com',
    'style guide of stripe.com',
    'styleguide of stripe.com'
  ])('"%s" picks the brand vertical', text => {
    expect(parseLocal(text).vertical).toBe('brand')
  })

  test.each([
    'fetch logo of stripe.com',
    'fetch the logo of stripe.com',
    'brand logo of stripe.com',
    'favicon of stripe.com',
    'icon of stripe.com',
    'get brand logo of stripe.com',
    'get brand favicon of stripe.com',
    'get brand icon of stripe.com'
  ])('"%s" picks the brand vertical, which carries the logo', text => {
    expect(parseLocal(text).vertical).toBe('brand')
  })

  test('a pdf phrase stays pdf when the sentence also says logo', () => {
    expect(parseLocal('generate PDF of the logo at stripe.com').vertical).toBe(
      'pdf'
    )
  })

  test('a pdf keyword stays pdf when the sentence also says logo', () => {
    expect(parseLocal('pdf of the logo at stripe.com').vertical).toBe('pdf')
  })

  test('a screenshot keyword stays screenshot when the sentence also says logo', () => {
    expect(parseLocal('screenshot of the logo at stripe.com').vertical).toBe(
      'screenshot'
    )
  })

  test('the brand sentence in the typing cycle is get brand of stripe.com', () => {
    expect(CYCLE.find(text => text.startsWith('get brand of '))).toBe(
      'get brand of stripe.com'
    )
  })

  test('the brand code sample sends the request the demo sends', () => {
    const { binding, method, opts, log, comment } = MAPS.CODE_TAB.brand
    expect(opts).toEqual(heroDemoRequests.REQUEST_OPTS.brand)
    expect(opts).toEqual({ brand: true, meta: false })
    expect({ binding, method, log, comment }).toEqual({
      binding: '{ brand }',
      method: 'metadata',
      log: 'brand.colors',
      comment: '{ primary, background, text, palette, … }'
    })
  })

  test('every typed prompt resolves to its own bundled result, so cycling never calls the API', () => {
    const keys = CYCLE.map(text => {
      expect(text).not.toMatch(/\/$/)
      const { vertical, url } = parseLocal(text)
      if (vertical === 'search') return 'search'
      return heroDemoRequests.snapshotKeyFor(
        vertical,
        heroDemoRequests.canonicalDemoUrl(url, vertical)
      )
    })
    expect(keys).not.toContain(null)
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys).toContain('instagram')
    expect(keys).toContain('xarticle')
    expect(keys).toContain('lyrics')
    expect(CYCLE.map(text => parseLocal(text).vertical)).not.toContain(
      'lighthouse'
    )
  })

  test('the markdown request skips metadata and the table of contents, so it opens on the page content', () => {
    expect(heroDemoRequests.REQUEST_OPTS.markdown).toEqual({
      data: { markdown: { attr: 'markdown', toc: false } },
      meta: false
    })
  })

  test('lyrics and transcript prompts parse to markdown, the YouTube transcript', () => {
    const lyrics = CYCLE.find(text => text.startsWith('get lyrics of '))
    expect(lyrics).toBe('get lyrics of youtube.com/watch?v=dQw4w9WgXcQ')
    expect(parseLocal(lyrics)).toMatchObject({
      vertical: 'markdown',
      url: 'https://youtube.com/watch?v=dQw4w9WgXcQ'
    })
    expect(
      parseLocal('get the transcript of youtube.com/watch?v=abc').vertical
    ).toBe('markdown')
  })

  test('product data prompts parse to data extraction', () => {
    expect(
      parseLocal('extract product data of amazon.com/dp/0735211299').vertical
    ).toBe('extract')
    expect(parseLocal('get the price of amazon.com/dp/B0C').vertical).toBe(
      'extract'
    )
    expect(
      parseLocal('extract metadata of linkedin.com/in/satyanadella').vertical
    ).toBe('metadata')
    expect(
      parseLocal('extract video of youtube.com/watch?v=dQw4w9WgXcQ').vertical
    ).toBe('video')
  })

  test('a typed product phrase wins over keywords inside the query', () => {
    expect(
      parseLocal('search the web for technical seo checklist').vertical
    ).toBe('search')
    expect(parseLocal('search the web for open graph tags').vertical).toBe(
      'search'
    )
    expect(parseLocal('seo tags of vercel.com').vertical).toBe('metadata')
  })

  test('the search prompt types the bundled query, with no URL', () => {
    const search = CYCLE.find(text => parseLocal(text).vertical === 'search')
    expect(search).toBe('search the web for query')
    expect(parseLocal(search).url).toBeFalsy()
  })

  test('the main example gets markdown', () => {
    expect(CYCLE[0]).toMatch(/^get markdown of /)
  })

  test('a product phrase matches its own case and word boundaries', () => {
    expect(parseLocal('get HTML of example.com').vertical).toBe('html')
    expect(parseLocal('get html of example.com').vertical).toBe('html')
    expect(parseLocal('get HTML for a screenshot').vertical).toBe('html')
    expect(parseLocal('generate PDF of example.com').vertical).toBe('pdf')
    expect(parseLocal('generate PDF of the screenshot').vertical).toBe('pdf')
    expect(parseLocal('search the web for a screenshot').vertical).toBe(
      'search'
    )
    expect(parseLocal('screenshot via search the web').vertical).toBe('search')
    expect(parseLocal('research the web').vertical).toBe('screenshot')
    expect(parseLocal('research the web for open graph tags').vertical).toBe(
      'metadata'
    )
    expect(
      parseLocal('research the web for open graph, then search the web')
        .vertical
    ).toBe('search')
    expect(parseLocal('search the webextra for screenshots').vertical).toBe(
      'screenshot'
    )
  })

  test('a keyword that is not a typed phrase still picks that product', () => {
    expect(parseLocal('pdf of example.com').vertical).toBe('pdf')
  })

  test('text with no product phrase or keyword stays on screenshot', () => {
    expect(parseLocal('hello there').vertical).toBe('screenshot')
  })

  test('composer renders the URL as an atomic chip in a contenteditable', () => {
    expect(composer).toContain('contentEditable')
    expect(composer).toContain('composerHtml(dSegments')
    expect(composerMarkup).toContain('contenteditable="false"')
    expect(composer).toContain('dangerouslySetInnerHTML')
    const editor = composerSlice(
      'const ComposerEditor',
      'export const readComposerText'
    )
    expect(editor).toContain('[data-url-tag]')
    expect(editor).not.toContain('grape')
  })

  test('editor focus shows on the composer ring, never as the global focus outline', () => {
    const editor = composerSlice(
      'const ComposerEditor',
      'export const readComposerText'
    )
    const focusRule = editor.slice(0, editor.indexOf('}') + 1)
    expect(focusRule).toMatch(/&:focus-visible\s*\{\s*outline: none;/)
    expect(composer).toMatch(
      /&:has\(\[contenteditable='true'\]:focus\) \{\s*\$\{addressFocus\}/
    )
    const chrome = fs.readFileSync(
      path.join(
        process.cwd(),
        'src/components/patterns/BrowserToolbar/chrome.js'
      ),
      'utf8'
    )
    const focus = chrome.slice(
      chrome.indexOf('export const addressFocus'),
      chrome.indexOf('export const addressField')
    )
    expect(focus).toContain('borderColor')
  })

  test('url chip draws its icon and tint from the brand', () => {
    const editor = composerSlice(
      'const ComposerEditor',
      'export const readComposerText'
    )
    expect(editor).toMatch(
      /\[data-url-tag\]::before \{\s+content: '';\s+background: white var\(--brand-icon, /
    )
    expect(editor).toContain('width: CHIP_ICON_SIZE')
    expect(editor).toContain('var(--brand-color, ')
    expect(editor).toContain('var(--brand-background, ')
    expect(editor).toContain('var(--brand-border, ')
  })

  test('the action pill is tinted, and inline so Home and End cross it', () => {
    const editor = composerSlice(
      'const ComposerEditor',
      'export const readComposerText'
    )
    expect(editor).toMatch(
      /\[data-action-tag\],\s+\[data-url-tag\] \{\s+\$\{theme\(\{ border: 1, borderRadius: '8px' \}\)\}/
    )
    const start = editor.indexOf('  [data-action-tag] {')
    const pill = editor.slice(start, editor.indexOf('})};', start))
    expect(pill).toContain("display: 'inline',")
    expect(pill).toContain("borderColor: 'indigo2'")
    expect(pill).toContain("backgroundColor: 'indigo0'")
    expect(pill).toContain("color: 'indigo8'")
    expect(hero).toContain('promptSegments(dText, D.vertical)')
  })

  test('a brand that loads late styles the editor without rewriting it', () => {
    expect(composer).toContain('style={brandVars(brand)}')
    expect(hero).toContain('brand={brand}')
  })

  test('only public domains are looked up, and never while searching', () => {
    const lookup = heroSlice('const brandHostname', 'const handleRun')
    expect(lookup).toContain("D.vertical === 'search' ? ''")
    expect(lookup).toContain('getBrandHostname(parseLocal(dText).url)')
    expect(lookup).toContain('useDomainBrand(brandHostname)')
  })

  test('url chip reveals a remove button on hover', () => {
    expect(composerMarkup).toContain('aria-label="Remove URL"')
    expect(composer).toContain('removeUrl()')
    const editor = composerSlice(
      'const ComposerEditor',
      'export const readComposerText'
    )
    expect(editor).toContain('[data-url-tag]:hover [data-url-action]')
    const remove = heroSlice('const removeUrl', 'const typedUrl')
    expect(remove).toContain('.replace(raw, ')
    expect(remove).toContain('.focus()')
  })

  test('a menu pick shows the start of the prompt, while typing follows the caret', () => {
    const pick = heroSlice('const applyPick', 'const pickVertical')
    expect(pick).toContain(
      'if (prompt !== dText) revealPromptStart.current = true'
    )
    expect(pick).toContain('editorRef.current.scrollLeft = 0')
    const scroll = hero.slice(
      hero.indexOf('if (revealPromptStart.current)'),
      hero.indexOf('}, [dText, isFocused])')
    )
    expect(scroll).toContain('revealPromptStart.current = false')
    expect(scroll.indexOf('scrollLeft = 0')).toBeLessThan(
      scroll.indexOf('scrollCaretIntoView(editorRef.current)')
    )
  })

  test('focusing mid-animation completes the current example', () => {
    const focus = heroSlice('const onEditorFocus', 'useIsomorphicLayoutEffect(')
    expect(focus).toContain('if (!anim.current.userTook)')
    expect(focus).toContain('CYCLE[anim.current.ci]')
    expect(focus).toContain('pendingCaret.current = target.length')
    expect(focus).toContain('runRequest(derive(target))')
    expect(hero).toMatch(
      /invalidateCyclingRequest\(\s*anim\.current\.userTook,\s*reqId\.current\s*\)/
    )
    expect(hero).toContain('cancelInFlight(reqId.current)')
    expect(hero.match(/releaseLoading\(\)/g)).toHaveLength(2)
    expect(hero).toContain('if (nextId !== reqId.current) releaseLoading()')
    expect(hero).toContain('trackReq(settleCancelledRequest)')
    expect(hero).toContain('trackRequestUpdate(current, update)')
    expect(hero).toContain('if (isFocused) return')
    expect(hero).toContain('scrollCaretIntoView(editorRef.current)')
    const picker = composer.slice(
      composer.indexOf('const PickerSlot'),
      composer.indexOf('const HeroNavSlot')
    )
    expect(picker).toContain("position: 'relative'")
    expect(composer).toContain("display: ['none', 'flex', 'flex', 'flex']")
  })

  test('caret survives re-renders via offset save and restore', () => {
    expect(composer).toContain('const getCaretOffset')
    expect(composer).toContain('const setCaretOffset')
    expect(hero).toContain('pendingCaret.current = getCaretOffset(el)')
    expect(hero).toContain('setCaretOffset(el, pendingCaret.current)')
  })
})
