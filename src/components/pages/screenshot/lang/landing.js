import React from 'react'
import { colors } from 'theme'

import { createAccent } from 'components/patterns/LangLandingPage/accent'
import { langLanding } from 'components/patterns/LangLandingPage/lang-landing'
import { findLanguage } from 'components/patterns/LangLandings/languages'
import { CDN_EDGES } from 'helpers/cdn-edges'

export const ACCENT = colors.red6

const Accent = createAccent(ACCENT)

export const screenshotLanding = ({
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
    path: '/screenshot',
    apiName: 'Screenshot API',
    docsHref: '/docs/guides/screenshot',
    Accent,
    activity: 'capturing',
    meta: {
      ...meta,
      image: 'https://cdn.microlink.io/banner/screenshot.jpeg'
    },
    article: { headline: `Website Screenshot API for ${label}`, ...article },
    howTo: { name: `How to take a website screenshot in ${label}`, ...howTo },
    hero: {
      title: (
        <>
          <Accent>{label}</Accent> Screenshot API
        </>
      ),
      subtitle: `The screenshot API for ${label} apps and AI agents. Any URL, captured with one HTTP request. ${replaces}`,
      demoAlt: `${label} website screenshot API example`
    },
    quickstart: {
      title: (
        <>
          Take a <Accent>screenshot</Accent>
          {` in ${label}`}
        </>
      ),
      ...quickstart
    },
    framework,
    comparison: {
      title: (
        <>
          Skip the <Accent>{comparison.tool}</Accent> maintenance
        </>
      ),
      caption: comparison.caption,
      selfHosted: {
        heading: `Self-hosted ${comparison.tool}`,
        points: comparison.selfHosted
      },
      microlink: [
        comparison.request,
        comparison.runsOn,
        'Autoscaled managed browser fleet with a 99.9% uptime SLA on paid plans',
        `Sub-second cached responses from ${CDN_EDGES} edge locations`,
        'Built-in adblock removes ads & cookie banners automatically',
        'Full-page, device emulation, overlays & DOM interaction included'
      ]
    },
    features: { runtime: shortLabel, ...features },
    tool: {
      caption: `Paste a URL and see the exact API request before you write a line of ${shortLabel}.`,
      cta: {
        label: 'Open the screenshot tool',
        href: '/tools/website-screenshot'
      }
    },
    faq: {
      title: `${label} Screenshot FAQ`,
      caption: `Everything ${shortLabel} developers ask before integrating the Microlink screenshot API.`,
      ...faq
    },
    cta
  })
}
