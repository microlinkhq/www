import React from 'react'

import Meta from 'components/elements/Meta/Meta'
import Layout from 'components/patterns/Layout'
import { RelatedUseCasesSection } from 'components/patterns/UseCaseStory/hub/related-use-cases'

import { faqPageStructured } from './landing/helpers'
import { FeatureHero } from './landing/hero'
import { ParamsSection } from './landing/params-section'
import {
  ExamplesSection,
  FeatureFaqSection,
  RelatedFeaturesSection
} from './landing/related-sections'
import { FeaturePageShell } from './landing/shell'

export const FeatureLanding = ({
  toc,
  hero,
  parameters,
  examples,
  Examples = ExamplesSection,
  related,
  relatedUseCases,
  faq,
  children
}) => (
  <Layout>
    <FeaturePageShell toc={toc}>
      <FeatureHero {...hero} />
      {children}
      {parameters && <ParamsSection {...parameters} />}
      <Examples {...examples} />
      <RelatedFeaturesSection {...related} />
      {relatedUseCases && <RelatedUseCasesSection {...relatedUseCases} />}
    </FeaturePageShell>
    <FeatureFaqSection questions={faq} />
  </Layout>
)

export const FeatureHead = ({ meta, faq }) => (
  <Meta
    title={meta.title}
    description={meta.description}
    schemaType='WebPage'
    structured={[faqPageStructured(faq)]}
  />
)
