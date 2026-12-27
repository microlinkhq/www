import React from 'react'

import { layout, theme } from 'theme'

import Container from 'components/elements/Container'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Text from 'components/elements/Text'
import Faq from 'components/patterns/Faq/Faq'
import { CallToAction } from 'components/patterns/CallToAction'
import Layout from 'components/patterns/Layout'

import {
  FAQ_ENTRIES,
  HERO_IMAGE,
  STRUCTURED_DATA
} from 'helpers/search-landing'

import HeroSection from 'components/pages/search/Hero'
import ComparisonSection from 'components/pages/search/ComparisonSection'
import RetrievalSection from 'components/pages/search/RetrievalSection'
import FiltersSection from 'components/pages/search/FiltersSection'
import PricingSection from 'components/pages/search/PricingSection'
import IntegrationSection from 'components/pages/search/IntegrationSection'
import UseCasesSection from 'components/pages/search/UseCasesSection'
import FinalCtaSection from 'components/pages/search/FinalCtaSection'

const GooglePage = () => (
  <Layout>
    <HeroSection />
    <ComparisonSection />
    <RetrievalSection />
    <FiltersSection />
    <PricingSection />
    <IntegrationSection />
    <UseCasesSection />
    <FinalCtaSection />

    <Faq
      title='Product Information'
      caption='Everything you need to know about Microlink Search, pricing, and supported search surfaces.'
      questions={FAQ_ENTRIES.map(({ question, answers, related }) => ({
        question,
        answer: (
          <>
            {answers.map(answer => (
              <Text as='p' key={answer} css={theme({ m: 0 })}>
                {answer}
              </Text>
            ))}
            {related && (
              <Text as='p' css={theme({ m: 0 })}>
                <Link href={related.href}>{related.label}</Link>.
              </Text>
            )}
          </>
        )
      }))}
    />
    <CallToAction
      id='cta'
      outcome='searching Google from a single call'
      cta='search:footer-cta'
    />

    <Container
      css={theme({
        justifyContent: 'center',
        pt: 5,
        maxWidth: layout.small
      })}
    >
      <Text
        as='p'
        css={theme({
          m: 0,
          color: 'black60',
          fontSize: [0, 0, 1, 1],
          lineHeight: 2,
          textAlign: 'center'
        })}
      >
        Google is a trademark of Google LLC. Microlink Search is an independent
        product and is not affiliated with or endorsed by Google.
      </Text>
    </Container>
  </Layout>
)

export const Head = () => (
  <Meta
    title='Microlink Search API: Structured Results for AI Agents'
    description='Google web, news, maps and shopping results as normalized JSON for RAG pipelines, LLM tools, and developer workflows. Not affiliated with Google.'
    image={HERO_IMAGE}
    structured={STRUCTURED_DATA}
  />
)

export default GooglePage
