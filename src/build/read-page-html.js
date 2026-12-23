'use strict'

const { readFileSync } = require('node:fs')
const path = require('node:path')

const readPageHtml = pathname => {
  const relativePath = pathname.replace(/^\//, '')
  const file = path.join(process.cwd(), 'public', relativePath, 'index.html')
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return undefined
  }
}

module.exports = { readPageHtml }
