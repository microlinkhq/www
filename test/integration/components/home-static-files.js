import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { SRC, walk } from '../../utils/jsx-source'

const STATIC = path.join(process.cwd(), 'static')
const SCREENSHOT_SNAPSHOT = path.join(STATIC, 'data/hero-demo/screenshot.json')

const imagesOf = file =>
  fs.readFileSync(file, 'utf8').match(/(?<=['"`])\/images\/[^'"`]*/g) ?? []

const images = walk(path.join(SRC, 'components/pages/home')).flatMap(imagesOf)

test('the home page names at least one image', () => {
  expect(images).not.toHaveLength(0)
})

test.each(images)('%s, which the home page shows, is a file', image => {
  const stats = fs.statSync(path.join(STATIC, image), { throwIfNoEntry: false })
  expect(stats?.isFile()).toBe(true)
})

test.skipIf(!fs.existsSync(SCREENSHOT_SNAPSHOT))(
  'the bundled screenshot carries the size its box is reserved with',
  () => {
    const { body } = JSON.parse(fs.readFileSync(SCREENSHOT_SNAPSHOT, 'utf8'))
    expect(body.data.screenshot.width).toBeGreaterThan(0)
    expect(body.data.screenshot.height).toBeGreaterThan(0)
  }
)
