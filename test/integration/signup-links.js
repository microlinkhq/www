import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { SRC, lineAt, relative } from '../utils/jsx-source'

const SHARED_SIGNUP_CODE = [
  'src/helpers/dashboard-url.js',
  'src/components/hook/use-dashboard-href.js',
  'src/components/patterns/SignupLink/index.js'
]

const NON_LINKING_TYPES = ['.scss']

const BASE = '$' + '{DASHBOARD_URL}'
const PATH = '$' + '{SIGNUP_PATH}'

const URL_BUILDER = /\b(?:signupUrl|dashboardUrl)\b/g

const HAND_BUILT_SIGNUP =
  /dashboard\.microlink\.io\/signup|\bSIGNUP_PATH\b|['"`}]\/signup\b/g

const JSX_SIGNUP_ATTRIBUTE =
  /\b(?:href|to)\s*=\s*\{?\s*['"`](?:https?:)?\/\/dashboard\.microlink\.io\/signup/g

const RULES = [
  {
    files: /\.(?:[cm]?[jt]sx?|json)$/,
    patterns: [URL_BUILDER, HAND_BUILT_SIGNUP]
  },
  { files: /\.mdx?$/, patterns: [URL_BUILDER, JSX_SIGNUP_ATTRIBUTE] }
]

const hasRule = file => RULES.some(({ files }) => files.test(file))

const srcFiles = () =>
  fs
    .readdirSync(SRC, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.join(entry.parentPath, entry.name))

const sourceFiles = () => [
  ...srcFiles(),
  ...fs.readdirSync(process.cwd()).filter(file => /^gatsby-/.test(file))
]

const offencesIn = (file, src) =>
  RULES.filter(({ files }) => files.test(file)).flatMap(({ patterns }) =>
    patterns.flatMap(pattern =>
      [...src.matchAll(pattern)].map(
        ({ 0: match, index }) => `${file}:${lineAt(src, index)} ${match}`
      )
    )
  )

describe('sign-up links', () => {
  test.each([
    ['page.js', 'signupUrl({ cta })'],
    ['page.js', 'dashboardUrl(SIGNUP_PATH)'],
    ['page.js', "href='https://dashboard.microlink.io/signup'"],
    ['page.js', `\`${BASE}/signup\``],
    ['page.js', "DASHBOARD_URL + '/signup'"],
    ['page.js', 'DASHBOARD_URL + SIGNUP_PATH'],
    ['page.js', `\`${BASE}${PATH}\``],
    ['page.js', "new URL('/signup', base)"],
    ['page.js', 'new URL(SIGNUP_PATH, base)'],
    ['page.js', 'new URL("/signup?cta=a", base)'],
    ['page.js', 'DASHBOARD_URL.concat(`/signup`)'],
    ['page.jsx', 'signupUrl()'],
    ['page.ts', 'signupUrl()'],
    ['page.tsx', 'signupUrl()'],
    ['page.mjs', 'signupUrl()'],
    ['page.cjs', 'signupUrl()'],
    ['links.json', '{ "href": "https://dashboard.microlink.io/signup" }'],
    ['post.md', "import { signupUrl } from 'helpers/dashboard-url'"],
    ['post.mdx', 'dashboardUrl()'],
    ['post.md', "<a href='https://dashboard.microlink.io/signup'>a</a>"],
    ['post.md', '<a href="http://dashboard.microlink.io/signup">a</a>'],
    ['post.md', "<a href='//dashboard.microlink.io/signup'>a</a>"],
    ['post.md', "<Link href={'https://dashboard.microlink.io/signup'} />"],
    ['post.md', '<Link href={`https://dashboard.microlink.io/signup`} />'],
    ['post.md', '<Link to="https://dashboard.microlink.io/signup" />']
  ])('a hand built link in %s is reported: %s', (file, src) => {
    expect(offencesIn(file, src)).not.toEqual([])
  })

  test.each([
    ['page.js', "<SignupLink cta='a'>a</SignupLink>"],
    ['page.js', `\`${BASE}/api/v1/session-keys\``],
    ['page.js', "new URL('/login', base)"],
    ['post.md', '[a](https://dashboard.microlink.io/signup)'],
    ['post.md', 'Sign up at https://dashboard.microlink.io/signup'],
    ['style.scss', 'signupUrl()']
  ])('a tracked link in %s is allowed: %s', (file, src) => {
    expect(offencesIn(file, src)).toEqual([])
  })

  test('reports the line of the link', () => {
    expect(offencesIn('page.js', 'a\nsignupUrl()')).toEqual([
      'page.js:2 signupUrl'
    ])
  })

  test('every source file type is either checked or cannot link', () => {
    const unchecked = srcFiles().filter(
      file => !hasRule(file) && !NON_LINKING_TYPES.includes(path.extname(file))
    )

    expect(unchecked).toEqual([])
  })

  test('the files that build the site are checked', () => {
    expect(sourceFiles()).toEqual(
      expect.arrayContaining(['gatsby-node.js', 'gatsby-ssr.js'])
    )
  })

  test('are only built by the shared sign-up code', () => {
    const offences = sourceFiles()
      .filter(hasRule)
      .map(file => relative(path.resolve(file)))
      .filter(file => !SHARED_SIGNUP_CODE.includes(file))
      .flatMap(file => offencesIn(file, fs.readFileSync(file, 'utf8')))

    expect(offences).toEqual([])
  })
})
