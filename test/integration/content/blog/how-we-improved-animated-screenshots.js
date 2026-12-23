import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { slug } from 'github-slugger'
import { describe, expect, test } from 'vitest'

const MAX_VIDEO_BYTES = 2_000_000

const REVIEWED_VIDEOS = [
  {
    source: '/images/animated-screenshot-threejs.mp4',
    sha256: 'd6037cb2040c52831174f3062141b309ce9e233700d62b77edabd9799fa92500'
  },
  {
    source: '/images/animated-screenshot-sauron.mp4',
    sha256: '99f8c78f00355d45d1959874484af7db59cc9a85fd59f4304aed207ee3d3e712'
  }
]

const read = path =>
  readFileSync(new URL(`../../../../${path}`, import.meta.url))

const SLUG = 'how-we-improved-animated-screenshots'

const post = read(`src/content/blog/${SLUG}.md`).toString()

const [intro, ...sections] = post.split(/^## /m)

const getSection = title =>
  sections.find(section => section.startsWith(`${title}\n`))

const videos = post.match(/<Video[\s\S]*?\/>/g)

const getRequestRatio = scene => {
  const row = post.match(new RegExp(`^\\| ${scene} \\|.*$`, 'm'))[0]
  const [before, after] = row.match(/[\d.]+(?=s \|)/g).map(Number)
  return `${(after / before).toFixed(1)}×`
}

describe('how we improved animated screenshots', () => {
  test('is linked from the changelog with its title', () => {
    const title = post.match(/^title: '(.+)'$/m)[1]
    expect(slug(title)).toBe(SLUG)
    expect(read('src/content/fragments/changelog.md').toString()).toContain(
      `[${title}](/blog/${SLUG})`
    )
  })

  test('shows the reviewed videos in order, light enough to autoplay', () => {
    const sources = videos.map(video => video.match(/src='([^']+)'/)[1])
    expect(sources).toEqual(REVIEWED_VIDEOS.map(({ source }) => source))
    REVIEWED_VIDEOS.forEach(({ source, sha256 }) => {
      const file = read(`static${source}`)
      expect(createHash('sha256').update(file).digest('hex')).toBe(sha256)
      expect(file.length).toBeLessThan(MAX_VIDEO_BYTES)
    })
  })

  test('describes each video and reserves its space', () => {
    expect(videos[0]).toMatch(/aria-label='[^']*three\.js[^']+'/)
    expect(videos[1]).toMatch(/aria-label='[^']*eye[^']+'/)
    videos.forEach(video =>
      expect(video).toContain("aspectRatio: '1600 / 550'")
    )
  })

  test('uses no em dashes', () => {
    expect(post).not.toContain('—')
  })

  test('states the cost in the summary and in the body', () => {
    const threejs = getRequestRatio('three.js')
    const sauron = getRequestRatio('Sauron')
    const cost = getSection('Smoother clips take longer, and requests can fail')
    expect(intro).toContain(`**${sauron} to ${threejs}** as long`)
    expect(cost).toContain(
      `the three.js request took ${threejs} as long and the Sauron request ${sauron}`
    )
  })
})

describe('the pages about when a recording starts', () => {
  test.each([
    'src/content/docs/api/parameters/screenshot/animated.md',
    'src/components/pages/use-cases/website-screenshot/animated-screenshots.js'
  ])('%s says it starts after the page loads', path => {
    const page = read(path).toString()
    expect(page).not.toMatch(/starts at navigation/i)
    expect(page).toMatch(/recording starts after the page loads/i)
  })
})
