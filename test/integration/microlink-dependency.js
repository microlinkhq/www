import { spawnSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { parseSync } from 'vite'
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
    [
      'grep',
      '--no-color',
      '--untracked',
      '-lE',
      MQL_MODULE_SPECIFIER,
      '--',
      ...CODE_PATHS
    ],
    { encoding: 'utf8' }
  )
  expect(status === 0 || status === GIT_GREP_NO_MATCHES).toBe(true)
  return stdout.split('\n').filter(Boolean)
}

const SESSION_AWARE_CLIENTS = [
  'src/components/pages/editor/with-script.js',
  'src/helpers/microlink.js'
]

const BUILD_SDK_CLIENTS = [
  'scripts/fetch-data/providers/fetch-formats.js',
  'scripts/fetch-data/providers/fetch-hero-demo.js'
]

const EDITOR_TYPE_LOADERS = [
  'scripts/editor-monaco-dts.js',
  'src/components/pages/editor/monaco-types.js'
]

const SDK_SPECIFIER = 'microlink.io'

const literalSpecifier = node => {
  if (node?.type === 'Literal' && typeof node.value === 'string') {
    return node.value
  }
  if (
    node?.type === 'TemplateLiteral' &&
    node.expressions.length === 0 &&
    node.quasis.length === 1
  ) {
    return node.quasis[0].value.cooked
  }
}

const isRequireLoader = callee =>
  callee?.type === 'CallExpression'
    ? callee.callee?.name === 'createRequire'
    : callee?.type === 'Identifier' && callee.name.startsWith('require')

const requireSpecifiers = program => {
  const specifiers = []
  const visit = node => {
    if (!node || typeof node !== 'object') return
    if (node.type === 'CallExpression' && isRequireLoader(node.callee)) {
      const specifier = literalSpecifier(node.arguments[0])
      if (specifier) specifiers.push(specifier)
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(visit)
      else if (value && typeof value === 'object') visit(value)
    }
  }
  visit(program)
  return specifiers
}

const importedSpecifiers = (file, source) => {
  const { errors, module, program } = parseSync(file, source, { lang: 'jsx' })
  expect(errors).toEqual([])
  return [
    ...module.staticImports.map(({ moduleRequest }) => moduleRequest.value),
    ...module.staticExports.flatMap(({ entries }) =>
      entries.map(({ moduleRequest }) => moduleRequest?.value)
    ),
    ...module.dynamicImports.map(({ moduleRequest }) =>
      source.slice(moduleRequest.start + 1, moduleRequest.end - 1)
    ),
    ...requireSpecifiers(program)
  ]
}

const gatsbyFiles = () =>
  readdirSync(process.cwd(), { withFileTypes: true })
    .filter(
      entry =>
        entry.isFile() &&
        entry.name.startsWith('gatsby-') &&
        entry.name.endsWith('.js')
    )
    .map(entry => path.join(process.cwd(), entry.name))

const importsSdk = file => {
  const source = readFileSync(file, 'utf8')
  return (
    source.includes(SDK_SPECIFIER) &&
    importedSpecifiers(file, source).includes(SDK_SPECIFIER)
  )
}

const filesImportingSdk = () =>
  [...walk(SRC), ...walk(path.join(process.cwd(), 'scripts')), ...gatsbyFiles()]
    .filter(importsSdk)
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

  test('site code never names @microlink/mql outside the editor type loaders', () => {
    expect(filesImportingMql()).toEqual(EDITOR_TYPE_LOADERS)
  })

  test.each([
    "require('@microlink/mql')",
    "requireFromMicrolink('@microlink/mql')",
    "createRequire(import.meta.url)('@microlink/mql')"
  ])('counts %s as loading the client', source => {
    expect(importedSpecifiers('loader.js', source)).toContain('@microlink/mql')
  })

  test('does not count resolving the mql path as loading it', () => {
    const source = "requireFromMicrolink.resolve('@microlink/mql')"
    expect(importedSpecifiers('loader.js', source)).toEqual([])
  })

  test.each(EDITOR_TYPE_LOADERS)('%s reads only the mql types', file => {
    expect(
      importedSpecifiers(file, readFileSync(file, 'utf8')).filter(specifier =>
        specifier?.startsWith('@microlink/mql')
      )
    ).toEqual([])
  })

  test('direct SDK imports are the session-aware modules and the named build entrypoints', () => {
    expect(filesImportingSdk()).toEqual(
      [...SESSION_AWARE_CLIENTS, ...BUILD_SDK_CLIENTS].sort()
    )
  })

  test('a template-literal require() of the SDK counts as an import', () => {
    expect(importedSpecifiers('probe.js', 'require(`microlink.io`)')).toContain(
      SDK_SPECIFIER
    )
  })
})
