import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

const INDEXNOW_KEY = '1904ecf244db47dd82c8ec26e9a88254'

test('the IndexNow key file serves exactly its key', () => {
  const file = path.join(process.cwd(), 'static', `${INDEXNOW_KEY}.txt`)
  expect(fs.readFileSync(file, 'utf8')).toBe(INDEXNOW_KEY)
})
