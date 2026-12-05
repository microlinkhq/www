import fs from 'fs'
import path from 'path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { describe, expect, test } from 'vitest'

import csharp, {
  AUTH_HEADER_LINE,
  HELPER_SOURCE,
  OPTIONS_SOURCE,
  QUICKSTART_SOURCE,
  SAVE_SOURCE,
  SEND_CALL
} from '../../../../../../src/components/pages/pdf/lang/config/csharp'
import { LANG_LANDINGS } from '../../../../../../src/components/pages/pdf/lang/registry'
import { PRO_PLAN_REQUEST_TIMEOUT_SECONDS } from '../../../../../../src/helpers/plan-timeouts'

const ROOT = process.cwd()

const HTTP_TIMEOUT_SECONDS = Number(
  HELPER_SOURCE.match(/TimeSpan\.FromSeconds\((\d+)\)/)[1]
)

const snippets = () => [
  ...csharp.quickstart.steps.map(({ code }) => code),
  ...csharp.framework.examples.map(({ code }) => code)
]

const faqAnswer = question =>
  renderToStaticMarkup(
    <ServerLocation url='/pdf/csharp'>
      {csharp.faq.questions.find(item => item.question === question).answer}
    </ServerLocation>
  )

describe('C# PDF page', () => {
  test('is listed with the other languages and has a page', () => {
    expect(LANG_LANDINGS).toContainEqual({
      lang: 'csharp',
      label: 'C#',
      href: '/pdf/csharp'
    })
    expect(fs.existsSync(path.join(ROOT, 'src/pages/pdf/csharp.js'))).toBe(true)
  })

  test('every C# snippet is highlighted as C#', () => {
    for (const code of snippets().filter(({ title }) =>
      title.endsWith('.cs')
    )) {
      expect(code.language, code.title).toBe('csharp')
    }
  })

  test('the free endpoint examples ask for a PDF without metadata', () => {
    for (const source of [QUICKSTART_SOURCE, HELPER_SOURCE]) {
      expect(source).toContain('https://api.microlink.io')
      expect(source).toContain('pdf=true&meta=false')
    }
  })

  test('the authentication answer points at a call the class makes', () => {
    expect(HELPER_SOURCE).toContain(SEND_CALL)
    const answer = faqAnswer('How do I authenticate from C#?')
    expect(answer).toContain('pro.microlink.io')
    expect(answer).toContain(AUTH_HEADER_LINE.replace(/"/g, '&quot;'))
  })

  test('the client waits longer than the longest request the API runs', () => {
    expect(HTTP_TIMEOUT_SECONDS).toBeGreaterThan(
      PRO_PLAN_REQUEST_TIMEOUT_SECONDS
    )
    expect(faqAnswer('How do I set a timeout?')).toContain(
      `caps every request at ${HTTP_TIMEOUT_SECONDS}`
    )
  })

  test('the options and save snippets build on the quickstart class', () => {
    expect(OPTIONS_SOURCE).toContain('["pdf.format"]')
    expect(SAVE_SOURCE).toContain('Microlink.PdfUrlAsync(target')
    for (const { code } of csharp.framework.examples) {
      expect(code.source, code.title).toContain('Microlink.PdfUrlAsync(url')
    }
  })

  test('tracks its own CTAs', () => {
    expect(csharp.hero.primaryCta.cta).toBe('pdf-csharp:primary')
    expect(csharp.cta.primary.cta).toBe('pdf-csharp:footer-cta')
  })

  test('says a URL is required, since the API refuses raw HTML', () => {
    expect(faqAnswer('Can I pass an HTML string instead of a URL?')).toMatch(
      /The API renders a URL/
    )
  })
})
