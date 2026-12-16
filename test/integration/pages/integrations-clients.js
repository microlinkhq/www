import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { AGENT_CLIENTS } from '../../../src/helpers/agent-clients'
import manifest from '../../utils/fixtures/integrations.json'

const PAGES_DIR = path.join(process.cwd(), 'src/pages/integrations')
const ROUTE_LINE_LIMIT = 20
const RETIRED_CLIENT_IDS = [
  'claude-code',
  'codex',
  'cursor',
  'vscode',
  'gemini-cli'
]

const routeFor = id => path.join(PAGES_DIR, `${id}.js`)

const clientRoutes = () =>
  fs
    .readdirSync(PAGES_DIR)
    .filter(file =>
      fs.readFileSync(path.join(PAGES_DIR, file), 'utf8').includes('ClientPage')
    )
    .map(file => file.replace(/\.js$/, ''))
    .sort()

test('every agent client has a thin route file at /integrations/<id>', () => {
  AGENT_CLIENTS.forEach(({ id }) => {
    expect(fs.existsSync(routeFor(id)), id).toBe(true)
    const source = fs.readFileSync(routeFor(id), 'utf8')
    expect(source, id).toContain(`const CLIENT_ID = '${id}'`)
    expect(source.split('\n').length, id).toBeLessThan(ROUTE_LINE_LIMIT)
  })
})

test('every client route belongs to an agent client', () => {
  expect(clientRoutes()).toEqual(AGENT_CLIENTS.map(({ id }) => id).sort())
})

test('the client list matches the manifest the pages render, in order', () => {
  expect(
    AGENT_CLIENTS.map(({ id, label, path }) => ({ id, label, path }))
  ).toEqual(
    manifest.clients.map(({ id, label, path }) => ({ id, label, path }))
  )
})

test('a retired client page and its markdown twin redirect to the hub', () => {
  const { redirects } = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'vercel.json'), 'utf8')
  )
  const live = new Set(AGENT_CLIENTS.map(({ id }) => id))
  RETIRED_CLIENT_IDS.forEach(id => {
    expect(live.has(id), id).toBe(false)
    expect(fs.existsSync(routeFor(id)), id).toBe(false)
    ;['', '.md'].forEach(ext => {
      expect(
        redirects.find(({ source }) => source === `/integrations/${id}${ext}`),
        id + ext
      ).toMatchObject({ destination: `/integrations${ext}` })
    })
  })
})
