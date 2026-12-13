'use strict'

const {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync
} = require('node:fs')
const path = require('node:path')

const MANIFEST_NAME = '.static-files.json'

const listFiles = dir =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.relative(dir, path.join(entry.parentPath, entry.name)))
    .map(file => file.split(path.sep).join('/'))
    .sort()

const readManifest = manifestPath =>
  existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : []

const isInside = (dir, file) => !path.relative(dir, file).startsWith('..')

const pruneStaleStatic = ({ staticDir, publicDir }) => {
  const manifestPath = path.join(publicDir, MANIFEST_NAME)
  const current = listFiles(staticDir)
  const currentSet = new Set(current)
  const stale = readManifest(manifestPath).filter(file => !currentSet.has(file))

  for (const file of stale) {
    const target = path.resolve(publicDir, file)
    if (isInside(publicDir, target)) rmSync(target, { force: true })
  }

  mkdirSync(publicDir, { recursive: true })
  writeFileSync(manifestPath, `${JSON.stringify(current, null, 2)}\n`)
  return stale
}

module.exports = { pruneStaleStatic, MANIFEST_NAME }

if (require.main === module) {
  const root = path.resolve(__dirname, '..')
  const stale = pruneStaleStatic({
    staticDir: path.join(root, 'static'),
    publicDir: path.join(root, 'public')
  })
  for (const file of stale) console.log(`pruned public/${file}`)
}
