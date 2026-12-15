import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

const PAGES_DIR = path.join(process.cwd(), 'src/pages/integrations')
const CLIENTS_FILE = path.join(process.cwd(), 'src/helpers/agent-clients.js')

const clientIds = [
  ...fs.readFileSync(CLIENTS_FILE, 'utf8').matchAll(/^ {4}id: '([^']+)',$/gm)
].map(([, id]) => id)

test('every agent client has a thin route file at /integrations/<id>', () => {
  expect(clientIds.length).toBeGreaterThan(0)
  clientIds.forEach(id => {
    const file = path.join(PAGES_DIR, `${id}.js`)
    expect(fs.existsSync(file), id).toBe(true)
    const source = fs.readFileSync(file, 'utf8')
    expect(source, id).toContain(`const CLIENT_ID = '${id}'`)
    expect(source.split('\n').length, id).toBeLessThan(20)
  })
})
