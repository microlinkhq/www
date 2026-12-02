import { describe, expect, test } from 'vitest'

import { getSkillPageDescription } from '../../../src/helpers/skill-page-description'
import { MAX_LENGTH, MIN_LENGTH } from '../../utils/meta-description'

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
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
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
    const baseDescription = `${'word '.repeat(30)}${'unbroken'.repeat(
      12
    )} tail.`
    const description = getSkillPageDescription({ baseDescription, title: 'x' })
    const kept = description.slice(0, -1)
    expect(description.endsWith('…')).toBe(true)
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
    expect(baseDescription.startsWith(kept)).toBe(true)
    expect(baseDescription[kept.length]).toBe(' ')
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

  test('continues past a first sentence that is under 70 characters', () => {
    const firstSentence =
      "Improve a site's internal linking from Google Search Console data."
    const description = getSkillPageDescription({
      baseDescription: SEO_LINK_BUILDING,
      title: 'seo-link-building'
    })
    const kept = description.slice(0, -1)
    expect(description.startsWith(firstSentence)).toBe(true)
    expect(kept.length).toBeGreaterThan(firstSentence.length)
    expect(description.endsWith('…')).toBe(true)
    expect(description).not.toContain(FALLBACK_SUFFIX)
    expect(SEO_LINK_BUILDING.startsWith(kept)).toBe(true)
    expect(SEO_LINK_BUILDING[kept.length]).toBe(' ')
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  })

  test('keeps a long description when its first sentence is short', () => {
    const baseDescription = `Fast. Keep ${'the real description '.repeat(
      10
    )}in view.`
    const description = getSkillPageDescription({
      baseDescription,
      title: 'fast'
    })
    expect(description.startsWith('Fast.')).toBe(true)
    expect(description).not.toContain(FALLBACK_SUFFIX)
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  })

  test('stops before a second sentence after an exclamation', () => {
    const first =
      'Ship the change before review starts, and include the tests in that same pull request!'
    const description = getSkillPageDescription({
      baseDescription: `${first} Keep ${'the rest of the guide '.repeat(
        10
      )}in view.`,
      title: 'ship'
    })
    expect(description).toBe(first)
  })

  test('stops before a second sentence after a question', () => {
    const first =
      'Need a link preview that matches the design system you already ship to customers?'
    const description = getSkillPageDescription({
      baseDescription: `${first} Keep ${'the rest of the guide '.repeat(
        10
      )}in view.`,
      title: 'preview'
    })
    expect(description).toBe(first)
  })

  test('ends a long sentence at the first semicolon', () => {
    const clause =
      'Install this skill from the repository before wiring it into a running agent'
    const description = getSkillPageDescription({
      baseDescription: `${clause}; keep ${'the rest of the guide '.repeat(
        10
      )}in view.`,
      title: 'install'
    })
    expect(description).toBe(`${clause}.`)
  })

  test('strips a trailing exclamation before the guide suffix', () => {
    expect(
      getSkillPageDescription({
        baseDescription: 'Resolve avatars from email!',
        title: 'unavatar'
      })
    ).toBe(`Resolve avatars from email. ${FALLBACK_SUFFIX}`)
  })

  test('strips a trailing question mark before the guide suffix', () => {
    expect(
      getSkillPageDescription({
        baseDescription: 'Resolve avatars from email?',
        title: 'unavatar'
      })
    ).toBe(`Resolve avatars from email. ${FALLBACK_SUFFIX}`)
  })

  test('uses the skill summary exactly when there is one', () => {
    const summary =
      'Find pages stuck on page two in Search Console and link to them from pages that already rank.'
    expect(
      getSkillPageDescription({
        summary,
        baseDescription: SEO_LINK_BUILDING,
        title: 'seo-link-building'
      })
    ).toBe(summary)
    expect(
      getSkillPageDescription({
        summary: 'Short summary.',
        baseDescription: SEO_LINK_BUILDING,
        title: 'seo-link-building'
      })
    ).toBe('Short summary.')
  })

  test.each([undefined, ''])(
    'applies the rule when the summary is %j',
    summary => {
      expect(
        getSkillPageDescription({
          summary,
          baseDescription: MICROLINK_MCP,
          title: 'mcp'
        })
      ).toBe(
        'Not an entry point. Product tools, arguments, checkout, and the error envelope are in the microlink skill.'
      )
    }
  )

  test('cuts the seo-link-building description before its open parenthesis', () => {
    expect(
      getSkillPageDescription({
        baseDescription: SEO_LINK_BUILDING,
        title: 'seo-link-building'
      })
    ).toBe(
      "Improve a site's internal linking from Google Search Console data. Guards every internal link with a test…"
    )
  })

  test.each([
    ['(', ')'],
    ['[', ']'],
    ['{', '}'],
    ['“', '”'],
    ['«', '»'],
    ['"', '"']
  ])('never leaves a %s open in a cut description', (open, close) => {
    const baseDescription = `Short first sentence here. Keeps ${'every word '.repeat(
      5
    )}in view ${open}${'and the long aside '.repeat(8)}ends${close} here.`
    const description = getSkillPageDescription({
      baseDescription,
      title: 'brackets'
    })
    expect(description).toBe(
      `Short first sentence here. Keeps ${'every word '.repeat(5)}in view…`
    )
    expect(description).not.toContain(open)
  })

  test('keeps a closed parenthesis inside a cut description', () => {
    const baseDescription = `Short first sentence here. Keeps (every word) ${'in view '.repeat(
      30
    )}here.`
    const description = getSkillPageDescription({
      baseDescription,
      title: 'closed'
    })
    expect(description).toContain('(every word)')
    expect(description.endsWith('…')).toBe(true)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  })

  test('prefers a whole sentence under 70 characters to a fragment', () => {
    const baseDescription = `Resolve avatars from email. Supports (${'many providers '.repeat(
      12
    )}and more).`
    expect(
      getSkillPageDescription({ baseDescription, title: 'unavatar' })
    ).toBe(`Resolve avatars from email. ${FALLBACK_SUFFIX}`)
  })

  test('ends without an ellipsis when the cut lands after a sentence', () => {
    const first = `Short first sentence here. Keeps ${'every word '.repeat(
      5
    )}in view.`
    const description = getSkillPageDescription({
      baseDescription: `${first} (${'and the long aside '.repeat(
        8
      )}ends) here.`,
      title: 'aside'
    })
    expect(description).toBe(first)
  })

  test.each([
    ['(', ')'],
    ['[', ']'],
    ['{', '}'],
    ['“', '”'],
    ['«', '»'],
    ['"', '"']
  ])('does not open a %s by cutting at a colon inside it', (open, close) => {
    const baseDescription = `Install this skill from the repository before wiring it into a running agent ${open}preview: keep ${'the rest of the guide '.repeat(
      8
    )}in view${close}.`
    const description = getSkillPageDescription({
      baseDescription,
      title: 'install'
    })
    expect(description).not.toContain(open)
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  })

  test('keeps a comma that sits inside a quotation', () => {
    const baseDescription = `Install this skill from the repository before wiring it into a running agent and say "hello, world"; keep ${'the rest of the guide '.repeat(
      10
    )}in view.`
    const description = getSkillPageDescription({
      baseDescription,
      title: 'quote'
    })
    expect(description).toContain('hello, world')
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  })

  test('does not add a period when the cut already ends on one', () => {
    const sentence =
      'Read the complete implementation notes for this workflow before you continue with the whole team.'
    const description = getSkillPageDescription({
      baseDescription: `${sentence} (Chapter 1. ${'The following pages explain more than the limit allows here. '.repeat(
        4
      )})`,
      title: 'notes'
    })
    expect(description).toBe(sentence)
  })

  test('does not add a period when the cut already ends on an ellipsis', () => {
    const sentence =
      'Read the complete implementation notes for this workflow before you continue with the rest…'
    const description = getSkillPageDescription({
      baseDescription: `${sentence} (Chapter 1. ${'The following pages explain more than the limit allows here. '.repeat(
        4
      )})`,
      title: 'notes'
    })
    expect(description).toBe(sentence)
  })

  test('keeps a short cut when the rest of the sentence does not fit', () => {
    const baseDescription = `Guards every internal link with a careful automated test (${'dead links '.repeat(
      20
    )}and more).`
    const description = getSkillPageDescription({
      baseDescription,
      title: 'guards'
    })
    expect(description).toBe(
      `Guards every internal link with a careful automated test. ${FALLBACK_SUFFIX}`
    )
  })

  test('does not leave a parenthesis open when a sentence splits inside it', () => {
    const baseDescription =
      'Read the complete implementation notes for this workflow (Chapter 1. The following pages explain the rest of the workflow in much greater detail than a meta description can hold) and then stop.'
    const description = getSkillPageDescription({
      baseDescription,
      title: 'chapter'
    })
    expect(description).not.toContain('(')
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  })
})
