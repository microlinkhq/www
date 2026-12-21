'use strict'

const fs = require('fs')
const path = require('path')
const debug = require('debug-logfmt')('data:providers')
const beautyError = require('beauty-error')

const PROVIDERS_DIR = path.resolve(__dirname, 'providers')

const loadProvider = providerPath =>
  require(path.resolve(PROVIDERS_DIR, providerPath))

const runProviders = (providerPaths, load = loadProvider) => {
  const runs = new Map()

  const run = (providerPath, waiting = []) => {
    if (waiting.includes(providerPath)) {
      const cycle = [...waiting, providerPath].join(' -> ')
      return Promise.reject(new Error(`providers wait on each other: ${cycle}`))
    }
    if (!runs.has(providerPath)) {
      runs.set(providerPath, start(providerPath, waiting))
    }
    return runs.get(providerPath)
  }

  const start = async (providerPath, waiting) => {
    const provider = load(providerPath)
    const chain = [...waiting, providerPath]
    await Promise.all((provider.after ?? []).map(next => run(next, chain)))
    const result = await provider()
    debug(providerPath.replace('.js', ''))
    return result
  }

  return Promise.all(providerPaths.map(providerPath => run(providerPath)))
}

module.exports = { runProviders }

if (require.main === module) {
  runProviders(fs.readdirSync(PROVIDERS_DIR)).catch(
    error => console.error(beautyError(error)) || process.exit(1)
  )
}
