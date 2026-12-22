import React from 'react'

import { createAccent } from 'components/patterns/LangLandingPage/accent'
import { langLanding } from 'components/patterns/LangLandingPage/lang-landing'
import { findLanguage } from 'components/patterns/LangLandings/languages'

export const ACCENT = '#3e55ff'

const DOCS_HREF = '/docs/api/getting-started/overview'

const Accent = createAccent(ACCENT)

export const metadataLanding = ({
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
    path: '/metadata',
    apiName: 'Metadata API',
    docsHref: DOCS_HREF,
    Accent,
    activity: 'extracting',
    meta,
    article: { headline: `Website Metadata API for ${label}`, ...article },
    howTo: { name: `How to extract website metadata in ${label}`, ...howTo },
    hero: {
      title: (
        <>
          <Accent>{label}</Accent> Metadata API
        </>
      ),
      subtitle,
      demoAlt: `${label} website metadata API example`
    },
    quickstart: {
      title: (
        <>
          Extract <Accent>metadata</Accent>
          {` in ${label}`}
        </>
      ),
      ...quickstart
    },
    framework: { target: 'framework', ...framework },
    comparison: {
      title: (
        <>
          Skip the <Accent>tag-parsing</Accent> maintenance
        </>
      ),
      ...comparison
    },
    features: { runtime: label, ...features },
    tool: {
      caption: `Paste a URL and see the exact metadata response before you write a line of ${label}.`,
      cta: {
        label: 'Open the sharing debugger',
        href: '/tools/sharing-debugger'
      }
    },
    faq: {
      title: `${label} Metadata API FAQ`,
      caption: `Everything ${label} developers ask before integrating the Microlink metadata API.`,
      ...faq
    },
    cta: {
      nextStep: 'Send your first request and ship metadata in minutes.',
      docs: { label: 'Read the API docs', href: DOCS_HREF }
    }
  })
}
