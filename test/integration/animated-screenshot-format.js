import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const SRC = path.join(process.cwd(), 'src')
const THIRD_PARTY_PLAYERS = path.join('pages', 'tools', 'embed-url')
const GENERATED_TYPES = path.join(
  'components',
  'pages',
  'editor',
  'monaco-dts.js'
)
const REMOVED_FORMATS = /webm(?![a-z])|vp9/i

const COMPETITOR_CLAIMS = [
  'Scrolling video capture',
  'ScreenshotAPI records a scrolling page',
  'Urlbox can output SVG images and record scrolling videos (WebM/MP4) of page content. Microlink records MP4 video'
]

const read = file => readFileSync(path.join(SRC, file), 'utf8')

const sourceFiles = readdirSync(SRC, { recursive: true }).filter(
  file =>
    /\.(js|md)$/.test(file) &&
    !file.startsWith(THIRD_PARTY_PLAYERS) &&
    file !== GENERATED_TYPES
)

describe('animated screenshot format', () => {
  test('only competitors are described as recording WebM', () => {
    const claims = sourceFiles.flatMap(file =>
      read(file)
        .split('\n')
        .filter(line => REMOVED_FORMATS.test(line))
        .filter(line => !COMPETITOR_CLAIMS.some(claim => line.includes(claim)))
        .map(line => `${file}: ${line.trim()}`)
    )
    expect(claims).toEqual([])
  })

  test('the use case does not offer a choice of container', () => {
    const useCase = read(
      'components/pages/use-cases/website-screenshot/animated-screenshots.js'
    )
    expect(useCase).not.toMatch(/frame rate and (the )?container/i)
    expect(useCase).not.toMatch(/fps \([^)]*\) and type/)
    expect(useCase).not.toMatch(/animated: \{[^}]*\btype:/)
  })

  test('the documented response pairs a clip with its own poster', () => {
    const docs = read('content/docs/api/parameters/screenshot/animated.md')
    const [, json] = docs.match(/```json\n([\s\S]*?)```/)
    const { screenshot } = JSON.parse(json).data
    const { animated } = screenshot
    expect(screenshot.url).toBe(animated.url.replace('.mp4', '-poster.png'))
    expect(screenshot).toMatchObject({
      width: animated.width,
      height: animated.height
    })
    expect(animated).toMatchObject({ type: 'mp4', codec: 'avc1.640020' })
    expect(animated).not.toHaveProperty('backend')
  })
})
