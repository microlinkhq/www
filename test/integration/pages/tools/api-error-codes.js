import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const SRC = path.join(process.cwd(), 'src')
const TOOL_FOLDERS = [
  'pages/tools',
  'components/patterns/Tools',
  'components/pages/screenshot',
  'components/pages/pdf/tool'
]
const OVERRIDES_API_STATUS = /\berr(or)?\.(statusCode|code)\s*=(?!=)/

const toolFiles = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return toolFiles(full)
    return entry.name.endsWith('.js') ? [full] : []
  })

const normalizesApiErrors = file =>
  fs.readFileSync(file, 'utf8').includes('normalizeApiError')

const TOOL_FILES = [
  ...new Set([
    ...TOOL_FOLDERS.flatMap(folder => toolFiles(path.join(SRC, folder))),
    ...toolFiles(SRC).filter(normalizesApiErrors)
  ])
].map(file => path.relative(SRC, file))

describe('tools', () => {
  test.each(TOOL_FILES)('%s reports the error code the API returned', file => {
    const source = fs.readFileSync(path.join(SRC, file), 'utf8')
    expect(source).not.toMatch(OVERRIDES_API_STATUS)
  })
})
