import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const root = process.cwd()
const vercel = JSON.parse(
  fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')
)

const RETIRED_LINK =
  /\/integrations\/mcp|(?:["'`(]|(?<!dashboard\.)microlink\.io)\/agents(?:\.md)?(?![\w-])/

const filesLinkingRetiredPaths = dir =>
  fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.join(entry.parentPath, entry.name))
    .filter(file => RETIRED_LINK.test(fs.readFileSync(file, 'utf8')))
    .map(file => path.relative(dir, file))
    .sort()

const redirect = source =>
  vercel.redirects.find(entry => entry.source === source)

describe('/integrations is the agent setup hub', () => {
  test.each([
    ['/integrations/mcp', '/integrations'],
    ['/integrations/mcp.md', '/integrations.md'],
    ['/agents', '/integrations'],
    ['/agents.md', '/integrations.md']
  ])('%s redirects permanently to %s', (source, destination) => {
    expect(redirect(source)).toEqual({ source, destination, permanent: true })
  })

  test('the retired pages are gone', () => {
    expect(fs.existsSync(path.join(root, 'src/pages/agents.js'))).toBe(false)
    expect(
      fs.existsSync(path.join(root, 'src/pages/integrations/mcp.js'))
    ).toBe(false)
  })

  test('no page links to a redirecting path', () => {
    expect(filesLinkingRetiredPaths(path.join(root, 'src'))).toEqual([])
  })

  test('the link guard catches both retired paths in any file type, and leaves look-alikes alone', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'integrations-redirect-'))
    const linking = {
      'a.jsx': "href: '/integrations/mcp'",
      'b.json': '{"href":"/agents"}',
      'c.mdx': '[setup](/agents#cursor)',
      'nested/d.scss': "url('/agents.md')",
      'e.js': "'Set up Microlink from microlink.io/agents first.'",
      'f.md': '[setup](https://microlink.io/agents/)',
      'g.js': "href: '/agents?ref=hero'",
      'h.jsx': 'href={`/agents#cursor`}'
    }
    const clean = {
      'logo.js': "src: '/images/agents/grok.svg'",
      'ua.js': "href: '/user-agents'",
      'hub.js': "'Set up Microlink from microlink.io/integrations'",
      'skills.js': "href: '/agents-skills'",
      'dashboard.md': '[Agents page](https://dashboard.microlink.io/agents)'
    }
    Object.entries({ ...linking, ...clean }).forEach(([file, body]) => {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
      fs.writeFileSync(path.join(dir, file), body)
    })
    try {
      expect(filesLinkingRetiredPaths(dir)).toEqual(Object.keys(linking).sort())
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })
})
