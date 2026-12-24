import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { isolatedGitEnv } from '../../utils/isolated-git-env'

const SCRIPT = path.join(process.cwd(), 'scripts', 'blog-slugger.js')
const BLOG_DIR = 'src/content/blog'
const DRAFT = `${BLOG_DIR}/draft.md`

let repo

const run = (command, args) =>
  execFileSync(command, args, {
    cwd: repo,
    env: isolatedGitEnv(),
    encoding: 'utf8',
    stdio: 'pipe'
  })

const git = (...args) => run('git', args)

const write = (file, content) => {
  const target = path.join(repo, file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, content)
}

const posts = () => fs.readdirSync(path.join(repo, BLOG_DIR)).sort()

const slugify = file => run(process.execPath, [SCRIPT, file])

beforeEach(() => {
  repo = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'slugger-')))
  git('init', '--quiet')
})

afterEach(() => fs.rmSync(repo, { recursive: true, force: true }))

describe('blog slugger', () => {
  test('names a new post after its title, leaving out parentheses', () => {
    write(DRAFT, "---\ntitle: 'Hello  World (draft)'\n---\nBody\n")
    git('add', DRAFT)

    slugify(DRAFT)

    expect(posts()).toEqual(['hello-world.md'])
    expect(git('ls-files')).toBe(`${BLOG_DIR}/hello-world.md\n`)
  })

  test('stages the rename of a post under a folder that looks like a flag', () => {
    const draft = `-notes/${DRAFT}`
    write(draft, "---\ntitle: 'Hello World'\n---\nBody\n")
    git('add', '--', draft)

    run(process.execPath, [SCRIPT, draft])

    expect(git('ls-files')).toBe(`-notes/${BLOG_DIR}/hello-world.md\n`)
  })

  test('renames a post git does not track', () => {
    write(DRAFT, "---\ntitle: 'Hello World'\n---\nBody\n")

    slugify(DRAFT)

    expect(posts()).toEqual(['hello-world.md'])
  })

  test('keeps the name of a post already committed', () => {
    write(DRAFT, "---\ntitle: 'Hello World'\n---\nBody\n")
    git('add', DRAFT)
    git('commit', '--quiet', '-m', 'post')

    slugify(DRAFT)

    expect(posts()).toEqual(['draft.md'])
  })

  test('never overwrites another post', () => {
    write(DRAFT, "---\ntitle: 'Hello World'\n---\nBody\n")
    write(`${BLOG_DIR}/hello-world.md`, 'taken\n')

    slugify(DRAFT)

    expect(posts()).toEqual(['draft.md', 'hello-world.md'])
  })

  test('keeps the name of a post without a title', () => {
    write(DRAFT, 'Body\n')

    slugify(DRAFT)

    expect(posts()).toEqual(['draft.md'])
  })

  test('only renames blog posts', () => {
    write('src/content/docs/draft.md', "---\ntitle: 'Hello World'\n---\n")

    slugify('src/content/docs/draft.md')

    expect(fs.existsSync(path.join(repo, 'src/content/docs/draft.md'))).toBe(
      true
    )
  })
})
