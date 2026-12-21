import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, test } from 'vitest'

import {
  SKILLS_CONTENT_DIR,
  pageExists
} from '../../../scripts/fetch-data/page-exists'

const SKILL_NAME = 'fetched-skill'
const FETCHED_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'page-exists-'))

fs.mkdirSync(path.join(FETCHED_ROOT, SKILLS_CONTENT_DIR), { recursive: true })
fs.writeFileSync(
  path.join(FETCHED_ROOT, SKILLS_CONTENT_DIR, `${SKILL_NAME}.md`),
  '# skill\n'
)

fs.mkdirSync(path.join(FETCHED_ROOT, SKILLS_CONTENT_DIR, 'nested'))
fs.writeFileSync(
  path.join(FETCHED_ROOT, SKILLS_CONTENT_DIR, 'nested', `${SKILL_NAME}.md`),
  '# skill\n'
)

afterAll(() => fs.rmSync(FETCHED_ROOT, { recursive: true, force: true }))

describe('page exists', () => {
  test.each([
    '/',
    '/metadata',
    '/metadata/',
    '/metadata?source=integrations#top',
    '/%6Detadata',
    '/docs%2Fguides',
    '/docs/guides',
    '/docs/api/getting-started/mcp',
    '/blog/automate-open-graph-audit',
    '/about'
  ])('finds the page %j is served from', href => {
    expect(pageExists(href)).toBe(true)
  })

  test.each([`/skills/${SKILL_NAME}`, `/skills/${SKILL_NAME}/`])(
    'finds the fetched skill page %j is served from',
    href => {
      expect(pageExists(href, FETCHED_ROOT)).toBe(true)
    }
  )

  test.each([
    '/skills/no-such-skill',
    `/${SKILL_NAME}`,
    `/docs/${SKILL_NAME}`,
    `/skills/nested/${SKILL_NAME}`
  ])('reports %j as missing next to a fetched skill', href => {
    expect(pageExists(href, FETCHED_ROOT)).toBe(false)
  })

  test.each([
    '/no-such-use-case-page',
    '/docs/api/getting-started/no-such-doc',
    '/fragments/changelog',
    '/../../gatsby-node',
    '/%2E%2E%2F%2E%2E%2Fgatsby-node',
    '/integrations/%2E%2E%2Fmetadata',
    '/%2E%2Fmetadata',
    '/docs/%2E%2Fguides',
    '/%zz'
  ])('reports %j as missing', href => {
    expect(pageExists(href)).toBe(false)
  })
})
