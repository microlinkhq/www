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
const captions = post.match(/<Figcaption>.*<\/Figcaption>/g)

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

  test('never presents stepped playback as rendering speed', () => {
    expect(captions).toHaveLength(2)
    captions.forEach(caption => {
      expect(caption).toContain(
        'Before: recorded in real time, including page load. After: captured frame by frame, once the page loads.'
      )
      expect(caption).toContain('is not a rendering speed')
      expect(caption).toContain('not in sync')
    })
    expect(captions[0]).toContain(
      'The FPS meter in the new clip follows our clock'
    )
    expect(getSection('Now the page waits for us')).toContain(
      'the server did not get faster'
    )
    expect(post).toContain('The count is not a frame rate.')
  })

  test('shows the measured frames and request times', () => {
    expect(post).toContain(
      '| three.js | 16 of 156 | **150 of 150** | 7.5s | 17.1s |'
    )
    expect(post).toContain(
      '| Sauron | 102 of 150 | **150 of 150** | 6.6s | 12.2s |'
    )
    expect(intro).toContain('a median of **150 of 150** frames were distinct')
    expect(intro).toContain('the medians were 16 of 156 and 102 of 150')
    expect(intro).toContain("subtitle: 'Smoother motion without a GPU'")
    expect(post).toContain('We tested four pages')
  })

  test('explains how the results were measured', () => {
    const results = getSection('Both WebGL scenes reached 150 distinct frames')
    expect(results).toContain('median of the three runs')
    expect(results).toContain('one request at a time')
    expect(results).toContain('not production traffic')
    expect(results).toContain('ignores very small changes')
  })

  test('says where the virtual clock stops helping', () => {
    const clock = getSection('Now the page waits for us')
    expect(clock).toContain('as long as each frame finishes within 5s')
    expect(clock).toContain('workers and network activity')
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

  test('states how heavy pages fail in the summary and in the body', () => {
    const limits = getSection(
      'Smoother clips take longer, and requests can fail'
    )
    ;[intro, limits].forEach(text => {
      expect(text).toContain('Very heavy pages can fail')
      expect(text).toContain('failed in all three runs')
      expect(text).toMatch(/other (homepage )?failed once/)
      expect(text).toContain('5.5× to 5.8×')
    })
    expect(limits).toContain('We have not confirmed what caused')
  })

  test('says when a clip starts and that it can still start unready', () => {
    const start = getSection('Clips start after the page loads')
    ;[intro, start].forEach(text => {
      expect(text).toContain('no longer completely white')
      expect(text).toContain('reaches its limit')
    })
    expect(start).toContain(
      'A clip can still start on a white page, a black page, or a loading screen.'
    )
  })

  test('says a slow page can freeze a clip that still succeeds', () => {
    expect(
      getSection('Smoother clips take longer, and requests can fail')
    ).toContain(
      'the last good image fills the rest of the clip, and the request can still succeed'
    )
  })

  test('says a video needs range requests to move', () => {
    expect(
      getSection('Smoother clips take longer, and requests can fail')
    ).toContain(
      'supports range requests. Without them, the video can stay still.'
    )
  })

  test('credits the second browser and the page load, not only the clock', () => {
    expect(
      getSection('Real-time recording cannot wait for a slow page')
    ).toContain('both browsers competed for it')
    expect(post).toContain('We did not measure each change alone.')
    expect(post).not.toContain('with this change alone')
  })

  test('uses no em dashes', () => {
    expect(post).not.toContain('—')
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
