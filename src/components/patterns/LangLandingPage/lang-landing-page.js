import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import Subhead from 'components/elements/Subhead'

import Faq from 'components/patterns/Faq/Faq'
import Features from 'components/patterns/Features/Features'
import Layout from 'components/patterns/Layout'
import { DashedGridOverlay } from 'components/patterns/DashedGridOverlay'

import { Comparison } from './comparison'
import { FinalCta } from './final-cta'
import { Framework } from './framework'
import { Hero } from './hero'
import { Quickstart } from './quickstart'

export const LangLandingPage = ({
  config,
  langs,
  accent,
  comparisonAccent = accent,
  demo,
  heroPaddingBottom,
  highlightFrameworkByLabel,
  toolCta
}) => (
  <Layout css={theme({ position: 'relative' })}>
    <DashedGridOverlay aria-hidden='true' />
    <Box css={theme({ position: 'relative', zIndex: 1 })}>
      <Hero
        hero={config.hero}
        breadcrumb={config.breadcrumb}
        demo={demo}
        paddingBottom={heroPaddingBottom}
      />
      <Quickstart quickstart={config.quickstart} accent={accent} />
      <Framework
        framework={config.framework}
        highlightByLabel={highlightFrameworkByLabel}
      />
      <Comparison comparison={config.comparison} accent={comparisonAccent} />
      <Features
        css={theme({ bg: 'transparent', pt: [4, 4, 5, 5], pb: [3, 3, 4, 4] })}
        title={
          <Subhead
            css={theme({
              width: '100%',
              textAlign: 'left'
            })}
          >
            {config.features.title}
          </Subhead>
        }
        caption={config.features.caption}
        features={config.features.items}
      />
      {toolCta}
      <Faq
        title={config.faq.title}
        caption={config.faq.caption}
        css={theme({ bg: 'transparent', pb: [4, 4, 5, 5] })}
        questions={config.faq.questions}
      />
      <FinalCta
        cta={config.cta}
        langs={langs}
        current={config.lang}
        accent={accent}
      />
    </Box>
  </Layout>
)
