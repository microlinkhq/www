import fs from 'fs'
import path from 'path'
import { describe, expect, test } from 'vitest'

const ROOT = path.resolve(__dirname, '../..')
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8')

const CLIP_DOC = read('src/content/docs/api/parameters/screenshot/clip.md')
const ASIDE = read('src/components/patterns/Aside/constants.js')

const MAX_CLIP_DEVICE_PIXELS = 40_000_000
const DEFAULT_DEVICE_SCALE_FACTOR = 2
const DEFAULT_VIEWPORT_HEIGHT = 800
const CLIP_HREF = '/docs/api/parameters/screenshot/clip'

const toNumber = value => Number(value.replace(/,/g, ''))

const devicePixels = (width, height) =>
  width * height * DEFAULT_DEVICE_SCALE_FACTOR ** 2

describe('screenshot.clip docs', () => {
  test('states the device pixel budget the API enforces', () => {
    expect(CLIP_DOC).toContain(MAX_CLIP_DEVICE_PIXELS.toLocaleString('en-US'))
    expect(CLIP_DOC).toContain(
      `At the default scale factor of ${DEFAULT_DEVICE_SCALE_FACTOR} that is ${(
        MAX_CLIP_DEVICE_PIXELS /
        DEFAULT_DEVICE_SCALE_FACTOR ** 2
      ).toLocaleString('en-US')} CSS pixels`
    )
  })

  test('the largest rectangle it names fits the budget', () => {
    const [, width, height] = CLIP_DOC.match(/such as ([\d,]+) by ([\d,]+)/)
    expect(devicePixels(toNumber(width), toNumber(height))).toBeLessThanOrEqual(
      MAX_CLIP_DEVICE_PIXELS
    )
  })

  test('the image size it names is the example rectangle at the default scale', () => {
    const [, x, y, width, height] = CLIP_DOC.match(
      /clip: \{ x: (\d+), y: (\d+), width: (\d+), height: (\d+) \}/
    )
    expect(Number(x)).toBeGreaterThanOrEqual(0)
    expect(Number(y)).toBeGreaterThanOrEqual(0)
    expect(CLIP_DOC).toContain(
      `a ${width} by ${height} rectangle returns a ${
        width * DEFAULT_DEVICE_SCALE_FACTOR
      } by ${height * DEFAULT_DEVICE_SCALE_FACTOR} image`
    )
  })

  test('names the default viewport height', () => {
    expect(CLIP_DOC).toContain(`default ${DEFAULT_VIEWPORT_HEIGHT} pixels tall`)
  })

  test('names every option the API refuses next to clip', () => {
    for (const option of ['fullPage', 'element', 'animated']) {
      expect(CLIP_DOC).toContain(
        `[${option}](/docs/api/parameters/screenshot/${option})`
      )
    }
    expect(CLIP_DOC).toContain('EINVALQUERY')
  })

  test('is linked from the sidebar, the screenshot page and the guide', () => {
    expect(ASIDE).toContain(`href: '${CLIP_HREF}'`)
    expect(
      read('src/content/docs/api/parameters/screenshot/index.md')
    ).toContain(`(${CLIP_HREF})`)
    expect(
      read('src/content/docs/guides/screenshot/customizing-output.md')
    ).toContain(`href='${CLIP_HREF}'`)
  })
})
