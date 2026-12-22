import React from 'react'

import { createAccent } from 'components/patterns/LangLandingPage/accent'
import { langLanding } from 'components/patterns/LangLandingPage/lang-landing'
import { findLanguage } from 'components/patterns/LangLandings/languages'

export const ACCENT = 'rgb(224, 0, 172)'

const DOCS_HREF = '/docs/guides/content-conversion/url-to-markdown'

const Accent = createAccent(ACCENT)

export const markdownLanding = ({
  lang,
  meta,
  article,
  howTo,
  subtitle,
  quickstart,
  framework,
  comparison,
  features,
  faq
}) => {
  const language = findLanguage(lang)
  const { label } = language

  return langLanding({
    language,
    path: '/markdown',
    apiName: 'URL to Markdown API',
    docsHref: DOCS_HREF,
    Accent,
    activity: 'converting',
    meta,
    article: { headline: `URL to Markdown API for ${label}`, ...article },
    howTo: { name: `How to convert a URL to markdown in ${label}`, ...howTo },
    hero: {
      title: (
        <>
          <Accent>{label}</Accent> URL to Markdown API
        </>
      ),
      subtitle,
      demoAlt: `${label} URL to markdown API example`
    },
    quickstart: {
      title: (
        <>
          Convert a URL to <Accent>markdown</Accent>
          {` in ${label}`}
        </>
      ),
      ...quickstart
    },
    framework: { target: 'framework', ...framework },
    comparison: {
      title: (
        <>
          Skip the <Accent>readability pipeline</Accent> maintenance
        </>
      ),
      ...comparison
    },
    features: { runtime: label, ...features },
    tool: {
      caption: `Paste a URL and see the exact markdown output before you write a line of ${label}.`,
      cta: {
        label: 'Open the URL to Markdown tool',
        href: '/tools/url-to-markdown'
      }
    },
    faq: {
      title: `${label} URL to Markdown FAQ`,
      caption: `Everything ${label} developers ask before integrating the Microlink URL to Markdown API.`,
      ...faq
    },
    cta: {
      nextStep: 'Send your first request and ship markdown in minutes.',
      docs: { label: 'Read the API docs', href: DOCS_HREF }
    }
  })
}
