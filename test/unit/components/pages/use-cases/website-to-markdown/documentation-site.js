import { execFile } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { afterEach, describe, expect, test } from 'vitest'

import { CONTENT } from '../../../../../../src/components/pages/use-cases/website-to-markdown/documentation-site'
import { ENTRY_CONCURRENCY } from '../../../../../../src/helpers/pro-plans'

const run = promisify(execFile)

const [listStep, saveStep, crawlStep] = CONTENT.how.steps

const API_KEY = 'test-key'

const SDK_STUB = `import { readFileSync, writeFileSync } from 'node:fs'

const site = JSON.parse(readFileSync('site.json'))
const log = { sitemap: [], markdown: [], maxInFlight: 0 }
let inFlight = 0

process.on('exit', () => writeFileSync('log.json', JSON.stringify(log)))

export default ({ apiKey }) => {
  log.apiKey = apiKey
  return {
    sitemap: async (url, options) => {
      log.sitemap.push([url, options])
      return {
        pages: site.urls.map(url => ({ url, lastmod: null })),
        errors: site.errors ?? []
      }
    },
    markdown: async (url, options) => {
      log.markdown.push([url, options])
      log.maxInFlight = Math.max(log.maxInFlight, ++inFlight)
      await new Promise(resolve => setTimeout(resolve, 5))
      inFlight--
      if (site.rejects?.includes(url)) throw new Error('the page timed out')
      return site.unmatched?.includes(url) ? null : '## ' + url
    }
  }
}
`

const folders = []

const readJson = async file => JSON.parse(await fs.readFile(file, 'utf8'))

const listFiles = async dir => {
  const entries = await fs.readdir(dir, {
    recursive: true,
    withFileTypes: true
  })
  return entries
    .filter(entry => entry.isFile())
    .map(entry =>
      path
        .relative(dir, path.join(entry.parentPath, entry.name))
        .split(path.sep)
        .join('/')
    )
    .sort()
}

const runScript = async site => {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'docs-to-markdown-'))
  folders.push(folder)
  const sdk = path.join(folder, 'node_modules', 'microlink.io')
  await fs.mkdir(sdk, { recursive: true })
  await fs.writeFile(
    path.join(sdk, 'package.json'),
    JSON.stringify({ type: 'module', exports: './index.js' })
  )
  await fs.writeFile(path.join(sdk, 'index.js'), SDK_STUB)
  await fs.writeFile(path.join(folder, 'site.json'), JSON.stringify(site))
  await fs.writeFile(path.join(folder, 'docs.mjs'), saveStep.code)

  const { stdout } = await run(process.execPath, ['docs.mjs'], {
    cwd: folder,
    env: { ...process.env, MICROLINK_API_KEY: API_KEY }
  })

  return {
    stdout,
    log: await readJson(path.join(folder, 'log.json')),
    files: await listFiles(path.join(folder, 'markdown')),
    read: file => fs.readFile(path.join(folder, 'markdown', file), 'utf8')
  }
}

afterEach(async () => {
  await Promise.all(
    folders
      .splice(0)
      .map(folder => fs.rm(folder, { recursive: true, force: true }))
  )
})

describe('the script that saves a documentation site', () => {
  test('lists and converts with the same options as the other two steps', async () => {
    const url = 'https://jestjs.io/docs/api'
    const { log } = await runScript({ urls: [url] })

    expect(log.apiKey).toBe(API_KEY)
    expect(log.sitemap).toEqual([
      [listStep.request.url, listStep.request.params.sitemap]
    ])
    const { markdown, meta } = crawlStep.request.params
    expect(log.markdown).toEqual([[url, { ...markdown, meta }]])
    expect(crawlStep.request.params.crawl.exclude).toBe(
      listStep.request.params.sitemap.exclude
    )
  })

  test('saves each page under its own path, with its address first', async () => {
    const { files, read, stdout } = await runScript({
      urls: [
        'https://jestjs.io/',
        'https://jestjs.io/docs',
        'https://jestjs.io/docs/api',
        'https://jestjs.io/docs/guides/'
      ]
    })

    expect(files).toEqual([
      'docs.md',
      'docs/api.md',
      'docs/guides/index.md',
      'index.md'
    ])
    expect(await read('docs/api.md')).toBe(
      'Source: https://jestjs.io/docs/api\n\n## https://jestjs.io/docs/api'
    )
    expect(stdout).toBe('4 of 4 pages saved\n')
  })

  test.each([
    ['the request fails', 'rejects', 'the page timed out'],
    ['nothing matches', 'unmatched', 'nothing matches the selector']
  ])('keeps going when %s, and lists the page', async (_, kind, reason) => {
    const { files, stdout } = await runScript({
      urls: ['https://jestjs.io/docs/a', 'https://jestjs.io/docs/b'],
      [kind]: ['https://jestjs.io/docs/a']
    })

    expect(files).toEqual(['docs/b.md'])
    expect(stdout).toContain('1 of 2 pages saved')
    expect(stdout).toContain('https://jestjs.io/docs/a')
    expect(stdout).toContain(reason)
    expect(stdout).not.toContain('Not listed')
  })

  test('prints what the sitemap could not read', async () => {
    const { stdout } = await runScript({
      urls: ['https://jestjs.io/docs/api'],
      errors: [{ url: 'https://jestjs.io/sitemap.xml', code: 'ESTATUS' }]
    })

    expect(stdout).toContain('Not listed')
    expect(stdout).toContain('ESTATUS')
    expect(stdout).not.toContain('Failed')
  })

  test('runs as many requests at a time as the entry plan allows', async () => {
    const urls = Array.from(
      { length: ENTRY_CONCURRENCY * 3 },
      (_, index) => `https://jestjs.io/docs/${index}`
    )
    const { log, files } = await runScript({ urls })

    expect(log.maxInFlight).toBe(ENTRY_CONCURRENCY)
    expect(files).toHaveLength(urls.length)
  })
})

describe('the FAQ about a docs site with no sitemap', () => {
  test('says that following links takes a depth of 2 or more', () => {
    const { answer } = CONTENT.faq.find(({ question }) =>
      question.includes('has no sitemap')
    )
    expect(answer).toContain(
      '/docs/api/parameters/crawl#depth) set to 2 or more'
    )
    expect(answer).toContain('up to a depth of 5')
  })
})
