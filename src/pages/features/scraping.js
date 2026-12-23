import React from 'react'

import { OverviewSection } from 'components/patterns/FeatureStory'
import {
  FeatureHead,
  FeatureLanding
} from 'components/patterns/FeatureStory/FeatureLanding'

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
    relatedUseCases={RELATED_USE_CASES}
    faq={FAQ_ITEMS}
  >
    <OverviewSection {...OVERVIEW} media={<ScrapingPrimerVisual />} />
  </FeatureLanding>
)

export const Head = () => <FeatureHead meta={META} faq={FAQ_ITEMS} />

export default ScrapingFeaturePage
