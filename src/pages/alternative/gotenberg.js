import React from 'react'

import Meta from 'components/elements/Meta/Meta'

import Layout from 'components/patterns/Layout'
import {
  AlternativeComparison,
  AlternativeHero,
  AlternativeWhySwitch,
  ProductFaq,
  ProductPricing,
  ProductStrengths,
  ProductTrademarks,
  toFaqQuestions
} from 'components/patterns/ProductStory'
import { CallToAction } from 'components/patterns/CallToAction'

import {
  COMPARISON,
  CTA,
  FAQ_CAPTION,
  FAQ_ITEMS,
  HERO,
  HONESTY,
  META,
  PRICING_CAPTION,
  STRUCTURED,
  TRADEMARKS,
  WHY_SWITCH
} from 'components/pages/gotenberg/shared'

const GotenbergAlternativePage = () => (
  <Layout>
    <AlternativeHero {...HERO} />
    <AlternativeWhySwitch {...WHY_SWITCH} />
    <ProductPricing caption={PRICING_CAPTION} />
    <AlternativeComparison {...COMPARISON} />
    <ProductStrengths id='gotenberg-strengths' {...HONESTY} />
    <ProductFaq caption={FAQ_CAPTION} questions={toFaqQuestions(FAQ_ITEMS)} />
    <CallToAction id='cta' {...CTA} />
    <ProductTrademarks>{TRADEMARKS}</ProductTrademarks>
  </Layout>
)

export const Head = () => (
  <Meta
    title={META.title}
    description={META.description}
    schemaType='WebPage'
    structured={STRUCTURED}
  />
)

export default GotenbergAlternativePage
