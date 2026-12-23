import React from 'react'

import { OverviewSection } from 'components/patterns/FeatureStory'
import {
  FeatureHead,
  FeatureLanding
} from 'components/patterns/FeatureStory/FeatureLanding'
import { RelatedUseCasesSection } from 'components/patterns/UseCaseStory/hub/related-use-cases'

import { AntibotHowVisual } from 'components/pages/antibot/how-visual'
import { Overview } from 'components/pages/antibot/overview'
import { Providers } from 'components/pages/antibot/providers'
import {
  EXAMPLES,
  FAQ_ITEMS,
  HERO,
  HOW,
  META,
  RELATED,
  RELATED_USE_CASES,
  TOC
} from 'components/pages/antibot/shared'

const AntibotFeaturePage = () => (
  <FeatureLanding
    toc={TOC}
    hero={HERO}
    examples={EXAMPLES}
    related={RELATED}
    relatedUseCases={<RelatedUseCasesSection {...RELATED_USE_CASES} />}
    faq={FAQ_ITEMS}
  >
    <Overview />
    <OverviewSection {...HOW} media={<AntibotHowVisual />} />
    <Providers />
  </FeatureLanding>
)

export const Head = () => <FeatureHead meta={META} faq={FAQ_ITEMS} />

export default AntibotFeaturePage
