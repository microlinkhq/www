import { describe, expect, test } from 'vitest'

import { splitSummary } from '../../../src/helpers/split-summary'

describe('splitSummary', () => {
  test('keeps a short summary whole', () => {
    const summary = 'Use pnpm for installs. Never npm or yarn.'
    expect(splitSummary(summary)).toEqual({ lead: summary, details: [] })
  })

  test('cuts a long summary at its first sentence', () => {
    const lead =
      "Improve a site's internal linking from Google Search Console data."
    const details = `Guards every internal link with a test${', and more'.repeat(
      15
    )}.`
    expect(splitSummary(`${lead} ${details}`)).toEqual({
      lead,
      details: [details]
    })
  })

  test('cuts at a colon and keeps the rest as a sentence', () => {
    const tail = `loops the review skill${', again'.repeat(20)}.`
    expect(
      splitSummary(
        `Drives each pull request to an empty code review and simplification: ${tail}`
      )
    ).toEqual({
      lead: 'Drives each pull request to an empty code review and simplification.',
      details: [`L${tail.slice(1)}`]
    })
  })

  test('skips a boundary too early to describe the skill', () => {
    const lead =
      'Not an entry point. Open this only when debugging the server itself.'
    const details = `Product tools live elsewhere${', and more'.repeat(15)}.`
    expect(splitSummary(`${lead} ${details}`)).toEqual({
      lead,
      details: [details]
    })
  })

  test('does not cut at an abbreviation, a domain or a URL', () => {
    const summary = `Compares pages rendered by a browser, e.g. the app at https://difftool.microlink.io${', and more'.repeat(
      15
    )}.`
    expect(splitSummary(summary)).toEqual({ lead: summary, details: [] })
  })

  test('splits the details into sentences', () => {
    const lead = 'Improve the internal linking of a site from search data.'
    const details = [
      'Finds pages at positions 10.5 to 20.5, e.g. the ones on difftool.microlink.io.',
      'Guards every link (dead links, redirects).',
      'Is it done?',
      'Then runs autopilot: comments, conflicts and CI.'
    ]
    expect(splitSummary([lead, ...details].join(' '))).toEqual({
      lead,
      details
    })
  })

  test('handles a missing summary', () => {
    expect(splitSummary(undefined)).toEqual({ lead: '', details: [] })
  })
})
