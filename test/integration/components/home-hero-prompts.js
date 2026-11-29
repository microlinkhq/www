import { describe, expect, test } from 'vitest'
import heroDemoRequests from '../../../src/components/pages/home/hero-demo-requests.js'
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
  slice('const PARSE_RULES', 'const DEFAULT_URLS'),
  'parseLocal'
)

const derived = name =>
  evaluate(
    [
      "const SEARCH_EXAMPLE = { query: 'query' }",
      'const { shortUrl } = heroDemoRequests',
      slice('const PROMPTS', 'const PARSE_RULES'),
      slice('const DEFAULT_URLS', 'const assertProductParity'),
      slice('const promptFor', 'const VERT_BORDER_ACTIVE')
    ].join('\n'),
    name
  )

const CYCLE = derived('CYCLE')
const EXAMPLE_CHIPS = derived('EXAMPLE_CHIPS')

const MAPS = evaluate(
  [
    'const { FN_SNIPPET, REQUEST_OPTS } = heroDemoRequests',
    slice('const AGENT_TASK', 'const agentPrompt'),
    slice('const INSTALL_COMMENT', 'const PROMPTS')
  ].join('\n'),
  '({ AGENT_TASK, REQUEST_OPTS, CODE_TAB })'
)

describe('home hero prompts', () => {
  test('example chips use the terse naming', () => {
    expect(EXAMPLE_CHIPS.map(chip => chip.text)).toEqual([
      'take screenshot',
      'detect technologies',
      'extract metadata',
      'get markdown',
      'fetch logo'
    ])
  })

  test('per-vertical maps stay key-synced with PROMPTS', () => {
    const keys = Object.keys(PROMPTS).sort()
    expect(Object.keys(MAPS.REQUEST_OPTS).sort()).toEqual(keys)
    expect(Object.keys(MAPS.CODE_TAB).sort()).toEqual(keys)
    expect(Object.keys(MAPS.AGENT_TASK).sort()).toEqual(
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

  test('every example chip parses to its own vertical', () => {
    expect(EXAMPLE_CHIPS.map(chip => chip.vertical)).toEqual([
      'screenshot',
      'technologies',
      'metadata',
      'markdown',
      'logo'
    ])
    EXAMPLE_CHIPS.forEach(({ text, vertical }) => {
      expect(parseLocal(text).vertical).toBe(vertical)
    })
  })

  test('every typing-cycle sentence parses to the intended vertical', () => {
    const want = [
      'screenshot',
      'pdf',
      'lighthouse',
      'technologies',
      'text',
      'function',
      'markdown',
      'logo'
    ]
    CYCLE.forEach((text, i) => {
      expect(parseLocal(text).vertical).toBe(want[i])
    })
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
    expect(composer).toContain("&:has([contenteditable='true']:focus)")
    expect(composerSlice('const composerFocus', 'const Composer =')).toContain(
      'borderColor'
    )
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
    const remove = heroSlice('const removeUrl', 'const pickExample')
    expect(remove).toContain('.replace(raw, ')
    expect(remove).toContain('.focus()')
  })

  test('focusing mid-animation completes the current example', () => {
    const focus = heroSlice('const onEditorFocus', 'useIsomorphicLayoutEffect(')
    expect(focus).toContain('anim.current.userTook')
    expect(focus).toContain('CYCLE[anim.current.ci]')
    expect(focus).toContain('pendingCaret.current = target.length')
  })

  test('caret survives re-renders via offset save and restore', () => {
    expect(composer).toContain('const getCaretOffset')
    expect(composer).toContain('const setCaretOffset')
    expect(hero).toContain('pendingCaret.current = getCaretOffset(el)')
    expect(hero).toContain('setCaretOffset(el, pendingCaret.current)')
  })
})
