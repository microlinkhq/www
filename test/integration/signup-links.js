import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { SRC, lineAt, relative } from '../utils/jsx-source'

const SHARED_SIGNUP_CODE = [
  'src/helpers/dashboard-url.js',
  'src/components/hook/use-dashboard-href.js'
]

const URL_BUILDER = /\b(?:signupUrl|dashboardUrl)\b/g

const HAND_BUILT_SIGNUP =
  /dashboard\.microlink\.io\/signup|DASHBOARD_URL\}\/signup|DASHBOARD_URL\}?\s*(?:\+\s*|\$\{)SIGNUP_PATH/g

const JSX_SIGNUP_ATTRIBUTE =
  /\b(?:href|to)\s*=\s*\{?\s*['"`]https:\/\/dashboard\.microlink\.io\/signup/g

const RULES = [
  { files: /\.[jt]sx?$/, patterns: [URL_BUILDER, HAND_BUILT_SIGNUP] },
  { files: /\.mdx?$/, patterns: [URL_BUILDER, JSX_SIGNUP_ATTRIBUTE] }
]

const sourceFiles = () => [
  ...fs.readdirSync(SRC, { recursive: true }).map(file => path.join(SRC, file)),
  ...fs.readdirSync(process.cwd()).filter(file => /^gatsby-.*\.js$/.test(file))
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
  test('are only built by the shared sign-up code', () => {
    const offences = sourceFiles()
      .filter(file => RULES.some(({ files }) => files.test(file)))
      .map(file => relative(path.resolve(file)))
      .filter(file => !SHARED_SIGNUP_CODE.includes(file))
      .flatMap(file => offencesIn(file, fs.readFileSync(file, 'utf8')))

    expect(offences).toEqual([])
  })
})
