import React from 'react'

import { Link } from 'components/elements/Link'
import { createAccent } from 'components/patterns/LangLandingPage/accent'
import { langLanding } from 'components/patterns/LangLandingPage/lang-landing'
import { findLanguage } from 'components/patterns/LangLandings/languages'
import { CDN_EDGES } from 'helpers/cdn-edges'

import { ACCENT } from '../shared'

export const Accent = createAccent(ACCENT)

export const pdfLanding = ({
  lang,
  meta,
  article,
  howTo,
  replaces,
  quickstart,
  framework,
  comparison,
  features,
  faq,
  cta
}) => {
  const language = findLanguage(lang)
  const { label, shortLabel } = language

  return langLanding({
    language,
    path: '/pdf',
    apiName: 'PDF API',
    docsHref: '/docs/guides/pdf',
    Accent,
    activity: 'converting',
    meta: { ...meta, image: 'https://cdn.microlink.io/banner/pdf.jpeg' },
    article: { headline: `HTML to PDF API for ${label}`, ...article },
    howTo: { name: `How to convert a URL to PDF in ${label}`, ...howTo },
    hero: {
      title: (
        <>
          <Accent>{label}</Accent> HTML to PDF API
        </>
      ),
      subtitle: `The PDF API for ${label} apps and AI agents. Any public URL, returned as a PDF with one HTTP request. ${replaces}`
    },
    quickstart: {
      title: (
        <>
          Convert a URL to <Accent>PDF</Accent>
          {` in ${label}`}
        </>
      ),
      ...quickstart
    },
    framework,
    comparison: {
      title: comparison.title,
      caption: comparison.caption,
      selfHosted: comparison.selfHosted,
      microlink: [
        comparison.request,
        comparison.runsOn,
        'Autoscaled managed browser fleet with a 99.9% uptime SLA on paid plans',
        `Sub-second cached responses from ${CDN_EDGES} edge locations`,
        comparison.paperSizes,
        comparison.printStyles
      ]
    },
    features: { runtime: shortLabel, ...features },
    tool: {
      caption: `Paste a URL and see the exact API request before you write a line of ${shortLabel}.`,
      cta: { label: 'Open the PDF tool', href: '/tools/website-to-pdf' }
    },
    faq: {
      title: `${label} PDF FAQ`,
      caption: (
        <>
          {`What ${shortLabel} developers ask before integrating. For formats, limits, and SLA, see the `}
          <Link href='/pdf'>PDF API overview</Link>.
        </>
      ),
      ...faq
    },
    cta
  })
}
