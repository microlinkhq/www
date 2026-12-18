const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const REPOSITORY = 'https://github.com/DavidHDev/react-bits.git'
const BACKGROUNDS = 'src/content/Backgrounds'
const REGISTRY = 'src/tools/background-studio/backgrounds'
const OUTPUT = path.resolve(__dirname, '../.background-lab')
const DARK_DEMO_BG = '#060010'

const BARE_IMPORT = /(?:from|import)\s*\(?\s*['"]([^'".][^'"]*)['"]/g
const REACT_DEFAULT_IMPORT = /import\s+(?:\*\s+as\s+)?React\b/
const DYNAMIC_IMPORT =
  /\(\) =>\s*import\(\s*'([^']+)'\s*\)(?:\.then\([^\n]*?\}\)\))?/g

const librariesOf = source =>
  [...source.matchAll(BARE_IMPORT)]
    .map(([, name]) => name)
    .filter(name => name !== 'react')

const withReact = source => {
  if (REACT_DEFAULT_IMPORT.test(source)) return source
  return `import React from 'react'\n${source.replace(
    /^['"]use client['"];?\n/,
    ''
  )}`
}

const localRegistry = (source, kept) =>
  source
    .replace(
      /^import \{ DARK_DEMO_BG \}.*$/m,
      `const DARK_DEMO_BG = '${DARK_DEMO_BG}'`
    )
    .replace(DYNAMIC_IMPORT, (_, from) => {
      const match = from.match(/content\/Backgrounds\/(\w+)\/(\w+)\.jsx$/)
      return match && kept.has(match[1])
        ? `() => import('./Backgrounds/${match[1]}/${match[2]}.js')`
        : 'null'
    })

const isInstalled = name => {
  try {
    require.resolve(name)
    return true
  } catch {
    return false
  }
}

const copyBackground = (from, to) => {
  const files = fs.readdirSync(from)
  const sources = files
    .filter(file => /\.jsx?$/.test(file))
    .map(file => fs.readFileSync(path.join(from, file), 'utf8'))
  if (!sources.flatMap(librariesOf).every(isInstalled)) return false
  fs.mkdirSync(to, { recursive: true })
  files.forEach(file => {
    const source = fs.readFileSync(path.join(from, file), 'utf8')
    if (!file.endsWith('.jsx')) {
      return fs.writeFileSync(path.join(to, file), source)
    }
    fs.writeFileSync(path.join(to, file.replace(/x$/, '')), withReact(source))
  })
  return true
}

const fetchBackgrounds = () => {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'react-bits-'))
  const git = (...args) => execFileSync('git', args, { stdio: 'inherit' })
  git('clone', '--depth=1', '--filter=blob:none', '--sparse', REPOSITORY, clone)
  git('-C', clone, 'sparse-checkout', 'set', BACKGROUNDS, REGISTRY)

  fs.rmSync(path.join(OUTPUT, 'Backgrounds'), { recursive: true, force: true })
  const names = fs.readdirSync(path.join(clone, BACKGROUNDS))
  const kept = new Set(
    names.filter(name =>
      copyBackground(
        path.join(clone, BACKGROUNDS, name),
        path.join(OUTPUT, 'Backgrounds', name)
      )
    )
  )
  const registry = fs.readFileSync(
    path.join(clone, REGISTRY, 'index.js'),
    'utf8'
  )
  fs.writeFileSync(
    path.join(OUTPUT, 'registry.js'),
    localRegistry(registry, kept)
  )
  fs.copyFileSync(
    path.join(clone, 'LICENSE.md'),
    path.join(OUTPUT, 'LICENSE.md')
  )
  fs.rmSync(clone, { recursive: true, force: true })
  console.log(`${kept.size} of ${names.length} backgrounds in ${OUTPUT}`)
}

const runWhenDirect = (main, current, run) => {
  if (main === current) run()
}

module.exports = {
  librariesOf,
  withReact,
  localRegistry,
  copyBackground,
  runWhenDirect
}

runWhenDirect(require.main, module, fetchBackgrounds)
