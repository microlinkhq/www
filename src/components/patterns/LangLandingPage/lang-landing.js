import React from 'react'

import { FREE_KEY_BADGES, FREE_KEY_LABEL, FREE_KEY_OFFER } from './free-key'
import { langStructured } from './lang-structured'

export const langLanding = ({
  language,
  path,
  apiName,
  docsHref,
  Accent,
  activity,
  meta,
  article,
  howTo,
  hero,
  quickstart,
  framework: { target, ...framework },
  comparison,
  features,
  tool,
  faq,
  cta
}) => {
  const { lang, label } = language
  const signupId = `${path.slice(1)}-${lang}`

  return {
    lang,
    label,

    meta: {
      ...meta,
      structured: langStructured({
        language,
        path,
        apiName,
        image: meta.image,
        article,
        howTo
      })
    },

    breadcrumb: [{ label: apiName, href: path }, { label }],

    hero: {
      ...hero,
      primaryCta: { label: FREE_KEY_LABEL, cta: `${signupId}:primary` },
      secondaryCta: { label: 'Read the docs', href: docsHref }
    },

    quickstart,

    framework: {
      title: (
        <>
          Drop it into your <Accent>{target}</Accent>
        </>
      ),
      ...framework
    },

    comparison: {
      title: comparison.title,
      caption: comparison.caption,
      columns: [
        { tone: 'negative', ...comparison.selfHosted },
        {
          tone: 'positive',
          heading: `Microlink for ${label}`,
          points: comparison.microlink
        }
      ]
    },

    features: {
      title: (
        <>
          Built for the way you write <Accent>{features.runtime}</Accent>.
        </>
      ),
      caption: features.caption,
      items: [
        ...features.items,
        { title: 'Free Tier', description: FREE_KEY_OFFER }
      ]
    },

    tool: {
      title: (
        <>
          Try it live in the <Accent>playground</Accent>
        </>
      ),
      ...tool
    },

    faq,

    cta: {
      title: (
        <>
          Start <Accent>{activity}</Accent>
          {` in ${label}`}
        </>
      ),
      caption: `${FREE_KEY_OFFER} ${cta.nextStep}`,
      primary: { label: FREE_KEY_LABEL, cta: `${signupId}:footer-cta` },
      secondary: cta.docs,
      badges: FREE_KEY_BADGES
    }
  }
}
