import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { AGENT_CLIENTS } from '../../../src/helpers/agent-clients'
import { AGENT_CLIENT_IDS } from '../../../src/helpers/agent-setup'

const PAGES_DIR = path.join(process.cwd(), 'src/pages/integrations')
const ROUTE_LINE_LIMIT = 20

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

test('the light client id list the toolbar reads matches the clients, in order', () => {
  expect(AGENT_CLIENT_IDS).toEqual(AGENT_CLIENTS.map(({ id }) => id))
})
