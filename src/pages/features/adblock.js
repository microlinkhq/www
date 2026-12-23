import React from 'react'

import { OverviewSection } from 'components/patterns/FeatureStory'
import {
  FeatureHead,
  FeatureLanding
} from 'components/patterns/FeatureStory/FeatureLanding'
import { RelatedUseCasesSection } from 'components/patterns/UseCaseStory/hub/related-use-cases'

import { AdblockCompare } from 'components/pages/adblock/compare'
import { Examples } from 'components/pages/adblock/examples'
import { AdblockHowVisual } from 'components/pages/adblock/how-visual'
import {
  EXAMPLES,
  FAQ_ITEMS,
  HERO,
  HOW,
  META,
  OVERVIEW,
  PARAMS,
  RELATED,
  RELATED_USE_CASES,
  TOC
} from 'components/pages/adblock/shared'

const AdblockFeaturePage = () => (
  <FeatureLanding
    toc={TOC}
    hero={HERO}
    parameters={PARAMS}
    examples={EXAMPLES}
    Examples={Examples}
    related={RELATED}
    relatedUseCases={<RelatedUseCasesSection {...RELATED_USE_CASES} />}
    faq={FAQ_ITEMS}
  >
    <OverviewSection {...OVERVIEW} media={<AdblockCompare />} />
    <OverviewSection {...HOW} media={<AdblockHowVisual />} />
  </FeatureLanding>
)

export const Head = () => <FeatureHead meta={META} faq={FAQ_ITEMS} />

export default AdblockFeaturePage
