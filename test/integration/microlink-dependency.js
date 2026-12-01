import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { SRC, relative, walk } from '../utils/jsx-source'

const CODE_PATHS = [
  'src/components',
  'src/helpers',
  'src/pages',
  'scripts',
  'gatsby-*.js'
]

const MQL_MODULE_SPECIFIER = '[\'"`]@microlink/mql[/\'"`]'
const GIT_GREP_NO_MATCHES = 1

const filesImportingMql = () => {
  const { status, stdout } = spawnSync(
    'git',
    ['grep', '--untracked', '-lE', MQL_MODULE_SPECIFIER, '--', ...CODE_PATHS],
    { encoding: 'utf8' }
  )
  expect(status === 0 || status === GIT_GREP_NO_MATCHES).toBe(true)
  return stdout.split('\n').filter(Boolean)
}

const SESSION_AWARE_CLIENTS = [
  'src/components/pages/editor/with-script.js',
  'src/helpers/microlink.js'
]

const STATIC_SDK_IMPORT =
  /^(?:import|export)\s[^'"`]*from ['"]microlink\.io['"]/m
const DYNAMIC_SDK_IMPORT = /\bimport\(\s*['"]microlink\.io['"]\s*\)/

const beforeFirstTemplateLiteral = source => source.split('`', 1)[0]

const importsSdk = source =>
  STATIC_SDK_IMPORT.test(beforeFirstTemplateLiteral(source)) ||
  DYNAMIC_SDK_IMPORT.test(source)

const filesImportingSdk = () =>
  walk(SRC)
    .filter(file => importsSdk(readFileSync(file, 'utf8')))
    .map(relative)
    .sort()

describe('microlink.io is the only API client', () => {
  test('package.json does not depend on @microlink/mql directly', () => {
    const { dependencies, devDependencies } = JSON.parse(
      readFileSync('package.json', 'utf8')
    )
    expect(dependencies).not.toHaveProperty('@microlink/mql')
    expect(devDependencies).not.toHaveProperty('@microlink/mql')
  })

  test('site code never imports @microlink/mql', () => {
    expect(filesImportingMql()).toEqual([])
  })

  test('only session-aware modules import the SDK, the rest use helpers/microlink', () => {
    expect(filesImportingSdk()).toEqual(SESSION_AWARE_CLIENTS)
  })
})
