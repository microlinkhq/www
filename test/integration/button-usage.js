import fs from 'node:fs'
import { describe, expect, test } from 'vitest'
import { variants } from '../../src/theme'
import { SRC, elementsOf, lineAt, relative, walk } from '../utils/jsx-source'

const SKIP = /\.stories\.|[\\/]story\.jsx$/
const VARIANTS = Object.keys(variants.buttons)
const ALWAYS_BUTTONS = ['Button', 'Checkout', 'SignupButton']
const LINK_BUTTON_HOSTS = ['SignupLink', 'DashboardLink']
const SIGNUP_BUTTON_OWNERS = [
  'src/components/patterns/SignupButton/index.js',
  'src/components/patterns/Checkout.js'
]
const SIGNUP_LITERAL = /['"`]\/signup(?:[?#][^'"`]*)?['"`]/.source
const SIGNUP_DASHBOARD_PATH = new RegExp(
  `\\bdashboardPath\\s*=\\s*(?:\\{\\s*(?:SIGNUP_PATH|${SIGNUP_LITERAL})\\s*\\}|${SIGNUP_LITERAL})`
)
const TYPO_ASSIGN = () =>
  /(fontSize|fontWeight|letterSpacing|textTransform)\s*[:=]\s*([^,}\n]+)/g
const NAMED_VALUE = /^\s*\{?\s*[A-Z][A-Z0-9_]+\b/
const VARIANT_PROP = () => /\bvariant\s*[:=]\s*\{?\s*['"]([^'"]+)['"]/g
const STYLED_BUTTON = () =>
  /(?:export\s+)?const\s+([A-Z]\w*)\s*=\s*styled\(Button\)/g
const ICON_IMPORT =
  /import\s*\{([^}]*)\}\s*from\s*['"](?:lucide-react|components\/icons\/[^'"]+)['"]/g
const DEFAULT_ICON_IMPORT =
  /import\s+([A-Z]\w*)\s+from\s*['"]components\/icons\/[^'"]+['"]/g

const files = walk(SRC).filter(file => !SKIP.test(file))
const sources = new Map(
  files.map(file => [file, fs.readFileSync(file, 'utf8')])
)

const iconNamesOf = src => {
  const named = [...src.matchAll(ICON_IMPORT)].flatMap(([, list]) =>
    list
      .split(',')
      .map(entry =>
        entry
          .trim()
          .split(/\s+as\s+/)
          .pop()
      )
      .filter(Boolean)
  )
  const defaults = [...src.matchAll(DEFAULT_ICON_IMPORT)].map(
    ([, name]) => name
  )
  return [...named, ...defaults, 'LucideIcon', 'ButtonIcon']
}

const visibleLabel = body =>
  body
    .replace(/<[^>]*>/g, '')
    .replace(/\{[^{}]*\?[\s():]*:[\s():]*\}/g, '')
    .replace(/\{[^{}]*&&[\s()]*\}/g, '')
    .trim()

const keepsIcon = (openingTag, body) =>
  /aria-label=/.test(openingTag) && visibleLabel(body) === ''

const decorativeIcon = ({ openingTag, body, src }) => {
  if (keepsIcon(openingTag, body)) return false
  const icon = new RegExp(`<(?:svg|${iconNamesOf(src).join('|')})\\b`)
  return icon.test(body)
}

const buttonNames = sourceMap => {
  const styled = [...sourceMap.values()].flatMap(src =>
    [...src.matchAll(STYLED_BUTTON())].map(([, name]) => name)
  )
  return [...new Set([...ALWAYS_BUTTONS, ...styled])]
}

const elementsIn = sourceMap => {
  const names = buttonNames(sourceMap)
  const buttonComponent = new RegExp(
    `\\bcomponent\\s*=\\s*\\{\\s*(?:${names.join('|')})\\s*\\}`
  )
  return [...sourceMap].flatMap(([file, src]) => {
    const fromButtons = names.flatMap(name =>
      elementsOf(src, name).map(element => ({ ...element, name }))
    )
    const fromLinkButtons = LINK_BUTTON_HOSTS.flatMap(name =>
      elementsOf(src, name)
        .filter(({ openingTag }) => buttonComponent.test(openingTag))
        .map(element => ({ ...element, name }))
    )
    return [...fromButtons, ...fromLinkButtons].map(element => ({
      ...element,
      file,
      src,
      where: `${relative(file)}:${lineAt(src, element.index)} <${element.name}>`
    }))
  })
}

const balancedBlock = (src, openAt) => {
  let depth = 0
  for (let i = openAt; i < src.length; i++) {
    const c = src[i]
    if (c === '/' && src[i + 1] === '/') {
      const nl = src.indexOf('\n', i + 2)
      i = nl === -1 ? src.length : nl
      continue
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2)
      i = end === -1 ? src.length : end + 1
      continue
    }
    if (c === "'" || c === '"' || c === '`') {
      const q = c
      i++
      while (i < src.length && src[i] !== q) {
        if (src[i] === '\\') i++
        i++
      }
      continue
    }
    if (c === '{') depth++
    else if (c === '}') {
      depth--
      if (depth === 0) return src.slice(openAt + 1, i)
    }
  }
  return ''
}

const variantViolations = sourceMap => {
  const fromCallSites = elementsIn(sourceMap).flatMap(({ openingTag, where }) =>
    [...openingTag.matchAll(VARIANT_PROP())].map(([, value]) => ({
      value,
      where
    }))
  )
  const fromStyledAttrs = [...sourceMap].flatMap(([file, src]) =>
    [...src.matchAll(/styled\(Button\)\.attrs\(/g)].flatMap(match => {
      const brace = src.indexOf('{', match.index + match[0].length)
      if (brace === -1) return []
      return [...balancedBlock(src, brace).matchAll(VARIANT_PROP())].map(
        ([, value]) => ({
          value,
          where: `${relative(file)}:${lineAt(
            src,
            match.index
          )} styled(Button).attrs`
        })
      )
    })
  )
  return [...fromCallSites, ...fromStyledAttrs]
    .filter(({ value }) => !VARIANTS.includes(value))
    .map(({ value, where }) => `${where} variant='${value}'`)
}

const capsViolations = sourceMap =>
  elementsIn(sourceMap)
    .filter(({ body }) => /<Caps\b/.test(body))
    .map(({ where }) => where)

const iconViolations = sourceMap =>
  elementsIn(sourceMap)
    .filter(decorativeIcon)
    .map(({ where }) => where)

const typeViolations = sourceMap =>
  elementsIn(sourceMap)
    .filter(({ openingTag }) =>
      [...openingTag.matchAll(TYPO_ASSIGN())].some(
        ([, , value]) => !NAMED_VALUE.test(value)
      )
    )
    .map(({ where }) => where)

const isSignupButtonOwner = file =>
  SIGNUP_BUTTON_OWNERS.includes(relative(file).replaceAll('\\', '/'))

const signupButtonViolations = sourceMap =>
  elementsIn(sourceMap)
    .filter(
      ({ name, file, openingTag }) =>
        (name === 'SignupLink' && !isSignupButtonOwner(file)) ||
        (name === 'DashboardLink' && SIGNUP_DASHBOARD_PATH.test(openingTag))
    )
    .map(({ where }) => where)

const report = (violations, fix) =>
  violations.length ? `\n\n${fix}\n  ${violations.join('\n  ')}\n` : undefined

const fixture = src => new Map([['fixture.js', src]])

describe('buttons follow the design system', () => {
  test('the theme defines exactly the default and featured variants', () => {
    expect(VARIANTS).toEqual(['default', 'featured'])
  })

  test('every variant passed to a button exists', () => {
    const violations = variantViolations(sources)
    expect(
      violations,
      report(
        violations,
        `Buttons only come in ${VARIANTS.join(' and ')} (AGENTS.md › Buttons):`
      )
    ).toEqual([])
  })

  test('every free sign-up button is the shared SignupButton', () => {
    const violations = signupButtonViolations(sources)
    expect(
      violations,
      report(
        violations,
        'Use <SignupButton> so every sign-up button looks the same (AGENTS.md › Buttons):'
      )
    ).toEqual([])
  })

  test('labels are plain text, never wrapped in Caps', () => {
    const violations = capsViolations(sources)
    expect(
      violations,
      report(
        violations,
        'Button already sets the uppercase label, its weight and size. Remove the Caps wrapper:'
      )
    ).toEqual([])
  })

  test('labeled buttons carry no decorative icon', () => {
    const violations = iconViolations(sources)
    expect(
      violations,
      report(
        violations,
        "Remove the icon next to the label. Only icon-only buttons (with an aria-label) keep an icon; the loading spinner comes from Button's loading prop:"
      )
    ).toEqual([])
  })

  test('no per-call label typography overrides', () => {
    const violations = typeViolations(sources)
    expect(
      violations,
      report(
        violations,
        'Button owns its label size, weight, tracking and case. Remove the override, or name a deliberate one as an UPPER_SNAKE constant:'
      )
    ).toEqual([])
  })

  test('the featured plan buy button is featured', () => {
    const src = sources.get(
      files.find(file => file.endsWith('/PaidPlanCard.js'))
    )
    expect(src).toMatch(/<Checkout[^>]*variant=\{featured \? 'featured'/)
  })
})

describe('button rules accept the real variants and reject the others', () => {
  test('default and featured are allowed, including braces and either quote', () => {
    expect(
      variantViolations(fixture('<Button variant="default">Buy</Button>'))
    ).toEqual([])
    expect(
      variantViolations(fixture("<Button variant='featured'>Buy</Button>"))
    ).toEqual([])
    expect(
      variantViolations(fixture('<Button variant={"featured"}>Buy</Button>'))
    ).toEqual([])
  })

  test('an unknown variant is rejected on a button, a signup link, and styled attrs', () => {
    expect(
      variantViolations(fixture('<Button variant="black">Buy</Button>'))
    ).toHaveLength(1)
    expect(
      variantViolations(fixture("<Button variant={'black'}>Buy</Button>"))
    ).toHaveLength(1)
    expect(
      variantViolations(
        fixture('<SignupButton variant="nope">Go</SignupButton>')
      )
    ).toHaveLength(1)
    expect(
      variantViolations(
        fixture('<SignupLink component={Button} variant="nope">Go</SignupLink>')
      )
    ).toHaveLength(1)
    expect(
      variantViolations(fixture('<SignupLink variant="nope">Go</SignupLink>'))
    ).toEqual([])
    expect(
      variantViolations(
        fixture(
          "const GenerateButton = styled(Button).attrs({ variant: 'nope' })``"
        )
      )
    ).toHaveLength(1)
  })

  test('a hand-built sign-up button is rejected, a text link is not', () => {
    expect(
      signupButtonViolations(
        fixture('<SignupLink component={Button}>Go</SignupLink>')
      )
    ).toHaveLength(1)
    expect(
      signupButtonViolations(
        fixture('<SignupLink component = { Button }>Go</SignupLink>')
      )
    ).toHaveLength(1)
    expect(
      signupButtonViolations(
        fixture(
          'const CustomButton = styled(Button)``\n<SignupLink component={CustomButton}>Go</SignupLink>'
        )
      )
    ).toHaveLength(1)
    expect(
      signupButtonViolations(
        fixture(
          '<DashboardLink component={Button} dashboardPath={SIGNUP_PATH}>Go</DashboardLink>'
        )
      )
    ).toHaveLength(1)
    expect(
      signupButtonViolations(
        fixture(
          "<DashboardLink component={Button} dashboardPath='/signup?plan=free'>Go</DashboardLink>"
        )
      )
    ).toHaveLength(1)
    expect(
      signupButtonViolations(
        fixture(
          "<DashboardLink component={Button} dashboardPath='/signup#email=a@b.com'>Go</DashboardLink>"
        )
      )
    ).toHaveLength(1)
    expect(
      signupButtonViolations(
        fixture(
          "<DashboardLink component={Button} dashboardPath={'/signup'}>Go</DashboardLink>"
        )
      )
    ).toHaveLength(1)
    expect(
      signupButtonViolations(
        fixture(
          "<DashboardLink component={Button} dashboardPath='/signup-pro'>Go</DashboardLink>"
        )
      )
    ).toEqual([])
    expect(
      signupButtonViolations(
        fixture(
          "<DashboardLink component={Button} dashboardPath={SIGNUP_PATH + '-pro'}>Go</DashboardLink>"
        )
      )
    ).toEqual([])
    expect(
      signupButtonViolations(
        fixture(
          "<DashboardLink component={Button} dashboardPath={'/signup' + '-pro'}>Go</DashboardLink>"
        )
      )
    ).toEqual([])
    expect(
      signupButtonViolations(
        new Map([
          [
            'src/components/pages/foo/patterns/Checkout.js',
            '<SignupLink component={Button}>Go</SignupLink>'
          ]
        ])
      )
    ).toHaveLength(1)
    expect(
      signupButtonViolations(
        fixture(
          '<DashboardLink component={Button} dashboardPath={PLAYGROUND_PATH}>Go</DashboardLink>'
        )
      )
    ).toEqual([])
    expect(
      signupButtonViolations(
        fixture('<DashboardLink dashboardPath={SIGNUP_PATH}>Go</DashboardLink>')
      )
    ).toEqual([])
    expect(
      signupButtonViolations(fixture('<SignupLink>Go</SignupLink>'))
    ).toEqual([])
    expect(
      signupButtonViolations(fixture('<SignupButton>Go</SignupButton>'))
    ).toEqual([])
  })

  test('a Caps label is rejected and a plain label is not', () => {
    expect(
      capsViolations(fixture('<Button><Caps>Buy</Caps></Button>'))
    ).toHaveLength(1)
    expect(capsViolations(fixture('<Button>Buy</Button>'))).toEqual([])
  })

  test('an icon beside a label is rejected, including when the button is named', () => {
    expect(iconViolations(fixture('<Button><svg /></Button>'))).toHaveLength(1)
    expect(
      iconViolations(fixture('<Button><LucideIcon /></Button>'))
    ).toHaveLength(1)
    expect(
      iconViolations(
        fixture(
          "import { Check } from 'lucide-react'\nconst Save = () => <Button>Save<Check /></Button>"
        )
      )
    ).toHaveLength(1)
    expect(
      iconViolations(fixture('<Button><ButtonIcon /></Button>'))
    ).toHaveLength(1)
    expect(
      iconViolations(fixture('<Button aria-label="Run">Run<svg /></Button>'))
    ).toHaveLength(1)
    expect(
      iconViolations(fixture('<Button aria-label="Run"><svg /></Button>'))
    ).toEqual([])
    expect(
      iconViolations(
        fixture(
          '<Button aria-label="Playback">{playing ? <svg /> : <svg />}</Button>'
        )
      )
    ).toEqual([])
    expect(
      iconViolations(
        fixture('<Button aria-label="Playback">{playing && <svg />}</Button>')
      )
    ).toEqual([])
    expect(
      iconViolations(
        fixture(
          '<Button aria-label="Playback">{playing ? \'Pause\' : <svg />}</Button>'
        )
      )
    ).toHaveLength(1)
    expect(
      iconViolations(
        fixture(
          '<Button aria-label="Playback">{playing ? <svg /> : \'Pause\'}</Button>'
        )
      )
    ).toHaveLength(1)
  })

  test('a variant after a nested attrs object is still checked', () => {
    expect(
      variantViolations(
        fixture(
          "const X = styled(Button).attrs({ style: { width: '100%' }, variant: 'black' })``"
        )
      )
    ).toHaveLength(1)
    expect(
      variantViolations(
        fixture(
          "const X = styled(Button).attrs({ style: { width: '100%' }, variant: 'featured' })``"
        )
      )
    ).toEqual([])
    expect(
      variantViolations(
        fixture(
          "const X = styled(Button).attrs({ label: '}', variant: 'black' })``"
        )
      )
    ).toHaveLength(1)
    expect(
      variantViolations(
        fixture(
          "const X = styled(Button).attrs({ /* } */ variant: 'black' })``"
        )
      )
    ).toHaveLength(1)
    expect(
      variantViolations(
        fixture(`const X = styled(Button).attrs({ // }
variant: 'black' })\`\``)
      )
    ).toHaveLength(1)
  })

  test.each(['fontSize', 'fontWeight', 'letterSpacing', 'textTransform'])(
    'a %s literal is rejected and a named constant is allowed',
    prop => {
      expect(
        typeViolations(
          fixture(`<Button css={{ ${prop}: '12px' }}>Buy</Button>`)
        )
      ).toHaveLength(1)
      expect(
        typeViolations(
          fixture(
            `<Button css={{ ${prop}: COMPACT_BUTTON_FONT_SIZE }}>Buy</Button>`
          )
        )
      ).toEqual([])
    }
  )

  test('a named constant does not excuse another typography override', () => {
    expect(
      typeViolations(
        fixture(
          '<Button fontSize={COMPACT_BUTTON_FONT_SIZE} fontWeight={400}>Run</Button>'
        )
      )
    ).toHaveLength(1)
    expect(
      typeViolations(
        fixture(
          '<Button fontSize={COMPACT_BUTTON_FONT_SIZE} fontWeight={ALSO_NAMED}>Run</Button>'
        )
      )
    ).toEqual([])
  })

  test('a comment apostrophe does not hide a typography override', () => {
    expect(
      typeViolations(
        fixture(
          "<Button css={theme({ /* don't shrink */ px: 3 })} fontWeight={400}>Run</Button>"
        )
      )
    ).toHaveLength(1)
    expect(
      typeViolations(
        fixture(`<Button css={theme({ // don't shrink
px: 3 })} fontWeight={400}>Run</Button>`)
      )
    ).toHaveLength(1)
  })
})
