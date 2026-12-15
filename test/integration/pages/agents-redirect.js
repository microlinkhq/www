import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const root = process.cwd()
const vercel = JSON.parse(
  fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')
)

const RETIRED_PATH = '/integrations/mcp'

const filesLinkingRetiredPath = dir =>
  fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.join(entry.parentPath, entry.name))
    .filter(file => fs.readFileSync(file, 'utf8').includes(RETIRED_PATH))
    .map(file => path.relative(dir, file))
    .sort()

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
    expect(filesLinkingRetiredPath(path.join(root, 'src'))).toEqual([])
  })

  test('no local npx setup sends readers to /agents for its config block', () => {
    const stale = /\[(MCP integration guide|integration page)\]\(\/agents\)/
    const offenders = fs
      .readdirSync(path.join(root, 'src'), {
        recursive: true,
        withFileTypes: true
      })
      .filter(entry => entry.isFile())
      .map(entry => path.join(entry.parentPath, entry.name))
      .filter(file => stale.test(fs.readFileSync(file, 'utf8')))
      .map(file => path.relative(root, file))
    expect(offenders).toEqual([])
  })

  test('the link guard reads every file type, not only .js and .md', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agents-redirect-'))
    const linking = ['a.jsx', 'b.json', 'c.mdx', 'nested/d.scss']
    linking.forEach(file => {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
      fs.writeFileSync(path.join(dir, file), `href: '${RETIRED_PATH}'`)
    })
    fs.writeFileSync(path.join(dir, 'clean.js'), "href: '/agents'")
    try {
      expect(filesLinkingRetiredPath(dir)).toEqual(linking)
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })
})
