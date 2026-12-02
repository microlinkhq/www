import { describe, expect, test } from 'vitest'

import { getSkillPageDescription } from '../../../src/helpers/skill-page-description'
import { MAX_LENGTH } from '../../utils/meta-description'

const LOOP_REVIEW =
  'Drives each pull request it is given to an empty code review and an empty simplification: loops the code-review-and-quality skill, testing every sibling of every condition the diff adds. The sibling list is the names that statement contains, including a name it leaves allowed, plus every member of a set the statement must cover (programs a gate checks, files an image copies). It is not every type or spelling that could be written in its place. Mutate each condition, then the code-simplification skill, and push every fix to the pull request branch. Then runs the autopilot skill on it: review comments, conflicts and CI until the pull request is merge-ready. Reviews in the tree the feature was written in when it is clean, and keeps one tree per pull request between runs.'

const SEO_LINK_BUILDING =
  "Improve a site's internal linking from Google Search Console data. Guards every internal link with a test (dead links, links to redirects, absolute self-links), finds striking-distance pages (positions 10.5 to 20.5) and low-CTR first-page pages, counts inbound links, and adds contextual links in existing sentences through exact-once scripted edits, shipped as reviewable PRs."

const WEEKLY_SUMMARY =
  "Fill your section of the team's weekly meeting page in Notion with what you shipped since the last meeting, built from your git commits across every repo in a workspace folder. Groups work by repo, writes one outcome per bullet, links every public page, pull request and package, verifies each link answers 200, and adds screenshots of visual changes."

const MICROLINK_MCP =
  'Not an entry point. Product tools, arguments, checkout, and the error envelope are in the microlink skill. Open this only when debugging the @microlink/mcp server itself.'

const DIFFTOOL =
  'Visual regression diffs between two URLs or two images with microlink difftool, via its CLI, its GitHub Action (sticky PR comment with screenshots), or the web app at difftool.microlink.io.'

const FALLBACK_SUFFIX =
  'Reusable AI automation skill guide with install command, usage patterns, and workflow examples.'

describe('getSkillPageDescription', () => {
  test.each([
    ['loop-review', LOOP_REVIEW],
    ['seo-link-building', SEO_LINK_BUILDING],
    ['weekly-summary', WEEKLY_SUMMARY],
    ['microlink-mcp', MICROLINK_MCP],
    ['difftool', DIFFTOOL]
  ])('fits the %s skill within 160 characters', (title, baseDescription) => {
    const description = getSkillPageDescription({ baseDescription, title })
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
    expect(baseDescription.startsWith(description.slice(0, -1))).toBe(true)
  })

  test('keeps a description that already fits', () => {
    const baseDescription =
      'Use pnpm for installs, adds, removals, scripts, dlx, and frozen lockfile workflows instead of npm or yarn.'
    expect(
      getSkillPageDescription({ baseDescription, title: 'use-pnpm' })
    ).toBe(baseDescription)
  })

  test('keeps the whole sentences that fit', () => {
    expect(
      getSkillPageDescription({ baseDescription: MICROLINK_MCP, title: 'mcp' })
    ).toBe(
      'Not an entry point. Product tools, arguments, checkout, and the error envelope are in the microlink skill.'
    )
  })

  test('ends a first sentence that is too long at its first clause', () => {
    expect(
      getSkillPageDescription({ baseDescription: LOOP_REVIEW, title: 'loop' })
    ).toBe(
      'Drives each pull request it is given to an empty code review and an empty simplification.'
    )
    expect(
      getSkillPageDescription({
        baseDescription: WEEKLY_SUMMARY,
        title: 'weekly'
      })
    ).toBe(
      "Fill your section of the team's weekly meeting page in Notion with what you shipped since the last meeting."
    )
  })

  test('cuts a first clause that is too long at a word', () => {
    const baseDescription = `Drives ${'every pull request '.repeat(
      12
    )}to review.`
    const description = getSkillPageDescription({ baseDescription, title: 'x' })
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
    expect(description).toMatch(/request…$/)
  })

  test('adds the guide suffix to a short description', () => {
    expect(
      getSkillPageDescription({
        baseDescription: 'Resolve avatars from email.',
        title: 'unavatar'
      })
    ).toBe(`Resolve avatars from email. ${FALLBACK_SUFFIX}`)
  })

  test('falls back to the title', () => {
    expect(getSkillPageDescription({ title: 'keyvhq' })).toBe(
      `keyvhq. ${FALLBACK_SUFFIX}`
    )
  })

  test('leaves out the suffix when it does not fit', () => {
    expect(
      getSkillPageDescription({
        baseDescription: SEO_LINK_BUILDING,
        title: 'seo-link-building'
      })
    ).toBe("Improve a site's internal linking from Google Search Console data.")
  })
})
