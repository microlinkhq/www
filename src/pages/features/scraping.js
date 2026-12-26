import React from 'react'

import { OverviewSection } from 'components/patterns/FeatureStory'
import {
  FeatureHead,
  FeatureLanding
} from 'components/patterns/FeatureStory/FeatureLanding'
import { RelatedUseCasesSection } from 'components/patterns/UseCaseStory/hub/related-use-cases'

import { Playground } from 'components/pages/scraping/playground'
import { ScrapingPrimerVisual } from 'components/pages/scraping/primer-visual'
import {
  EXAMPLES,
  FAQ_ITEMS,
  HERO,
  META,
  OVERVIEW,
  PARAMS,
  RELATED,
  RELATED_USE_CASES,
  TOC
} from 'components/pages/scraping/shared'

const ScrapingFeaturePage = () => (
  <FeatureLanding
    toc={TOC}
    hero={HERO}
    parameters={PARAMS}
    examples={EXAMPLES}
    related={RELATED}
    relatedUseCases={<RelatedUseCasesSection {...RELATED_USE_CASES} />}
    faq={FAQ_ITEMS}
  >
    <OverviewSection {...OVERVIEW} media={<ScrapingPrimerVisual />} />
    <Playground />
  </FeatureLanding>
)

export const Head = () => <FeatureHead meta={META} faq={FAQ_ITEMS} />

export default ScrapingFeaturePage
