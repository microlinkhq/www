import React from 'react'
import { colors } from 'theme'

import { createAccent } from 'components/patterns/LangLandingPage/accent'
import { langLanding } from 'components/patterns/LangLandingPage/lang-landing'
import { findLanguage } from 'components/patterns/LangLandings/languages'

export const ACCENT = colors.violet7

const DOCS_HREF = '/docs/api/getting-started/overview'

const Accent = createAccent(ACCENT)

export const htmlLanding = ({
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
    path: '/html',
    apiName: 'HTML API',
    docsHref: DOCS_HREF,
    Accent,
    activity: 'extracting',
    meta,
    article: { headline: `HTML Extraction API for ${label}`, ...article },
    howTo: {
      name: `How to get the rendered HTML of any URL in ${label}`,
      ...howTo
    },
    hero: {
      title: (
        <>
          <Accent>{label}</Accent> HTML API
        </>
      ),
      subtitle,
      demoAlt: `${label} HTML API example`
    },
    quickstart: {
      title: (
        <>
          Get <Accent>HTML</Accent>
          {` in ${label}`}
        </>
      ),
      ...quickstart
    },
    framework: { target: 'framework', ...framework },
    comparison: {
      title: (
        <>
          Skip the <Accent>browser-farm</Accent> ops
        </>
      ),
      ...comparison
    },
    features: { runtime: label, ...features },
    tool: {
      caption: `Paste a URL and see the rendered output before you write a line of ${label}.`,
      cta: { label: 'Open the live demo', href: '/html' }
    },
    faq: {
      title: `${label} HTML API FAQ`,
      caption: `Everything ${label} developers ask before integrating the Microlink HTML API.`,
      ...faq
    },
    cta: {
      nextStep: 'Send your first request and get HTML back in minutes.',
      docs: { label: 'Read the API docs', href: DOCS_HREF }
    }
  })
}
