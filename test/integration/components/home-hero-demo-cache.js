import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'
import heroDemoRequests from '../../../src/components/pages/home/hero-demo-requests.js'

const { DEMO_URLS, INITIAL_VERTICAL } = heroDemoRequests

const snapshotFile = path.join(
  process.cwd(),
  `static/data/hero-demo/${INITIAL_VERTICAL}.json`
)

test.skipIf(!fs.existsSync(snapshotFile))(
  'the bundled snapshot matches what the hero will request',
  () => {
    const snapshot = JSON.parse(fs.readFileSync(snapshotFile))
    expect(snapshot.apiUrl).toContain(
      encodeURIComponent(DEMO_URLS[INITIAL_VERTICAL])
    )
    expect(snapshot.body.status).toBe('success')
    expect(snapshot.headers).toBeTypeOf('object')
  }
)
