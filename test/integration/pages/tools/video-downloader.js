import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { EXAMPLES } from '../../../../src/components/pages/video-downloader/shared'

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const PAGE = read('src/pages/tools/video-downloader.js')
const HERO = read('src/components/pages/video-downloader/hero/index.js')
const TOOL_PATH = '/tools/video-downloader'
const KEY_ONLY_HOSTS = /(^|\.)(tiktok\.com|youtube\.com|youtu\.be)\.?$/

describe('video downloader page', () => {
  test('offers only examples a signed-out visitor can run', () => {
    const hosts = EXAMPLES.map(({ url }) => new URL(url).hostname)
    expect(hosts.filter(host => KEY_ONLY_HOSTS.test(host))).toEqual([])
  })

  test('drops the Referer while mounted, so hotlink-protected hosts serve the file', () => {
    expect(HERO).toMatch(/^\s+useReferrerPolicy\('no-referrer'\)$/m)
  })

  test('never sets the policy from Head, which would outlive the page', () => {
    expect(PAGE).not.toMatch(/name=['"]referrer['"]/)
  })

  test.each([
    'src/components/patterns/Tools/toolCatalog.js',
    'src/components/patterns/Toolbar/ToolbarLinks.js',
    'src/components/patterns/Footer/Footer.js',
    'src/pages/tools.js'
  ])('is linked from %s', file => {
    expect(read(file)).toMatch(
      new RegExp(`['"](https://microlink\\.io)?${TOOL_PATH}['"]`)
    )
  })
})
