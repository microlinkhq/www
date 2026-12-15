import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const root = process.cwd()
const vercel = JSON.parse(
  fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')
)

const sourceFiles = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    return /\.(js|md)$/.test(entry.name) ? [full] : []
  })

describe('/integrations/mcp moved to /agents', () => {
  test('the old page and its markdown copy redirect permanently', () => {
    const redirect = source =>
      vercel.redirects.find(entry => entry.source === source)
    expect(redirect('/integrations/mcp')).toEqual({
      source: '/integrations/mcp',
      destination: '/agents',
      permanent: true
    })
    expect(redirect('/integrations/mcp.md')).toEqual({
      source: '/integrations/mcp.md',
      destination: '/agents.md',
      permanent: true
    })
  })

  test('the agents page exists and the old page is gone', () => {
    expect(fs.existsSync(path.join(root, 'src/pages/agents.js'))).toBe(true)
    expect(
      fs.existsSync(path.join(root, 'src/pages/integrations/mcp.js'))
    ).toBe(false)
  })

  test('no page links to the redirecting path', () => {
    const offenders = sourceFiles(path.join(root, 'src')).filter(file =>
      fs.readFileSync(file, 'utf8').includes('/integrations/mcp')
    )
    expect(offenders).toEqual([])
  })
})
