import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import createClient from 'microlink.io'
import { expect, test } from 'vitest'

import {
  GOOGLE_DTS,
  MICROLINK_DTS,
  MQL_DTS,
  PUPPETEER_DTS
} from '../../../../../src/components/pages/editor/monaco-dts'
import { setupMonaco } from '../../../../../src/components/pages/editor/monaco-setup'

const require = createRequire(import.meta.url)
const microlinkDir = dirname(require.resolve('microlink.io'))
const requireFromMicrolink = createRequire(require.resolve('microlink.io'))
const googleDir = dirname(requireFromMicrolink.resolve('@microlink/google'))
const mqlDir = dirname(requireFromMicrolink.resolve('@microlink/mql'))
const requireFromEditor = createRequire(require.resolve('@monaco-editor/react'))
const importEditorTypescript = name =>
  import(
    /* @vite-ignore */ pathToFileURL(
      requireFromEditor.resolve(
        `monaco-editor/languages/features/typescript/lib/${name}`
      )
    ).href
  )

const { typescript: ts } = await importEditorTypescript('typescriptServices')
const { libFileMap } = await importEditorTypescript('lib')

const CURSOR = '|'
const SNIPPET_FILE = '/snippet.ts'

const editorSetup = () => {
  const libraries = new Map()
  let compilerOptions
  const defaults = {
    setDiagnosticsOptions () {},
    setEagerModelSync () {},
    setCompilerOptions: options => {
      compilerOptions = options
    },
    addExtraLib: (source, path) => libraries.set(path, source)
  }
  setupMonaco({
    editor: { defineTheme () {} },
    languages: {
      typescript: {
        ScriptTarget: ts.ScriptTarget,
        ModuleKind: ts.ModuleKind,
        ModuleResolutionKind: ts.ModuleResolutionKind,
        javascriptDefaults: defaults,
        typescriptDefaults: defaults
      }
    }
  })
  return { compilerOptions, libraries }
}

const { compilerOptions, libraries } = editorSetup()

const languageServiceAt = snippet => {
  const position = snippet.indexOf(CURSOR)
  const sources = new Map([
    ...libraries,
    [SNIPPET_FILE, snippet.replace(CURSOR, '')]
  ])
  const sourceOf = name =>
    sources.get(name) ?? libFileMap[name.split('/').at(-1)]
  const service = ts.createLanguageService({
    getCompilationSettings: () => ({
      ...compilerOptions,
      lib: compilerOptions.lib.map(name => `lib.${name}.d.ts`)
    }),
    getScriptFileNames: () => [...sources.keys()],
    getScriptVersion: () => '1',
    getScriptSnapshot: name => {
      const source = sourceOf(name)
      return source && ts.ScriptSnapshot.fromString(source)
    },
    getCurrentDirectory: () => '/',
    getDefaultLibFileName: () => 'lib.d.ts',
    fileExists: name => sourceOf(name) !== undefined,
    readFile: sourceOf
  })
  return { service, position }
}

const suggestionsFor = snippet => {
  const { service, position } = languageServiceAt(snippet)
  const completions = service.getCompletionsAtPosition(
    SNIPPET_FILE,
    position,
    {}
  )
  return (completions?.entries ?? []).map(({ name }) => name)
}

const hoverOf = snippet => {
  const { service, position } = languageServiceAt(snippet)
  const info = service.getQuickInfoAtPosition(SNIPPET_FILE, position)
  return ts.displayPartsToString(info?.displayParts)
}

const withClient = code => `import createClient from 'microlink.io'
const microlink = createClient()
${code}`

test('the editor types are the ones each package publishes', () => {
  const published = (dir, file) => readFileSync(join(dir, file), 'utf8')
  expect(MICROLINK_DTS).toBe(published(microlinkDir, 'index.d.ts'))
  expect(GOOGLE_DTS).toBe(published(googleDir, 'index.d.ts'))
  expect(MQL_DTS).toBe(published(mqlDir, 'index.d.ts'))
  expect(PUPPETEER_DTS).toBe(published(microlinkDir, 'puppeteer-core.d.ts'))
})

test('loads every module the client types import', () => {
  const imported = [MICROLINK_DTS, GOOGLE_DTS, MQL_DTS].flatMap(dts =>
    [...dts.matchAll(/^import .*?(?:from |require\()'([^']+)'/gm)].map(
      ([, name]) => name
    )
  )
  const declared = [...libraries.values()].join('\n')
  expect(imported.length).toBeGreaterThan(0)
  for (const name of imported) {
    expect(declared).toContain(`declare module '${name}'`)
  }
})

test('suggests the types a data rule accepts', () => {
  expect(
    suggestionsFor(
      withClient(
        "microlink.extract('https://example.com', { price: { selector: 'a', type: '|' } })"
      )
    )
  ).toEqual(expect.arrayContaining(['string', 'number', 'url', 'price']))
})

test('suggests every method the client has', () => {
  const methods = Object.keys(createClient())
  expect(methods.length).toBeGreaterThan(0)
  expect(suggestionsFor(withClient('microlink.|'))).toEqual(
    expect.arrayContaining(methods)
  )
})

test('suggests the fields of a metadata result', () => {
  expect(
    suggestionsFor(
      withClient(
        "const metadata = await microlink.metadata('https://example.com')\nmetadata.|"
      )
    )
  ).toEqual(expect.arrayContaining(['title', 'description', 'image', 'logo']))
})

test('suggests the results of a search page', () => {
  expect(
    suggestionsFor(
      withClient("const page = await microlink.search('microlink')\npage.|")
    )
  ).toContain('results')
})

test('types the result page of every search surface', () => {
  const [, surfaces] = readFileSync(
    join(googleDir, 'index.d.ts'),
    'utf8'
  ).match(/interface TypeToPage \{([\s\S]*?)\}/)
  const pages = [...surfaces.matchAll(/(\w+): (\w+)/g)]
  expect(pages.length).toBeGreaterThan(1)
  for (const [, type, pageName] of pages) {
    const hover = hoverOf(
      withClient(
        `const pa|ge = await microlink.search('microlink', { type: '${type}' })`
      )
    )
    expect(hover, type).toBe(`const page: ${pageName}`)
  }
})

test('suggests Puppeteer page methods inside a function', () => {
  expect(
    suggestionsFor(
      withClient(
        "microlink.function('https://example.com', ({ page }) => page.|)"
      )
    )
  ).toEqual(
    expect.arrayContaining([
      'title',
      'url',
      '$eval',
      '$$eval',
      'evaluate',
      'waitForSelector',
      'waitForNavigation',
      'click',
      'content',
      'keyboard'
    ])
  )
})
