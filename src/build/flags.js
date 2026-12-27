'use strict'

const { cpSync, readdirSync } = require('node:fs')
const path = require('node:path')

const FLAGS_DIR = path.join(
  path.dirname(require.resolve('country-flag-icons/package.json')),
  '3x2'
)

const publishFlags = publicDir => {
  const outputDir = path.join(publicDir, 'images', 'flags')
  for (const file of readdirSync(FLAGS_DIR)) {
    if (path.extname(file) !== '.svg') continue
    cpSync(path.join(FLAGS_DIR, file), path.join(outputDir, file))
  }
}

module.exports = { publishFlags }
