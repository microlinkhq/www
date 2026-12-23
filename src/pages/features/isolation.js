import React from 'react'

import { OverviewSection } from 'components/patterns/FeatureStory'
import {
  FeatureHead,
  FeatureLanding
} from 'components/patterns/FeatureStory/FeatureLanding'

import { IsolationPrimerVisual } from 'components/pages/isolation/primer-visual'
import {
  EXAMPLES,
  FAQ_ITEMS,
  HERO,
  META,
  OVERVIEW,
  RELATED,
  TOC
} from 'components/pages/isolation/shared'

const IsolationFeaturePage = () => (
  <FeatureLanding
    toc={TOC}
    hero={HERO}
    examples={EXAMPLES}
    related={RELATED}
    faq={FAQ_ITEMS}
  >
    <OverviewSection {...OVERVIEW} media={<IsolationPrimerVisual />} />
  </FeatureLanding>
)

export const Head = () => <FeatureHead meta={META} faq={FAQ_ITEMS} />

export default IsolationFeaturePage
