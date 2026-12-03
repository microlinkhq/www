import React from 'react'
import Layout from 'components/patterns/Layout'
import {
  AlternativeComparison,
  AlternativeHero,
  AlternativeWhySwitch,
  ProductFaq,
  ProductPriceComparison,
  ProductStrengths,
  toFaqQuestions
} from 'components/patterns/ProductStory'
import { CallToAction } from 'components/patterns/CallToAction'
import Meta from 'components/elements/Meta/Meta'
import {
  COMPARISON,
  CTA,
  FAQ_CAPTION,
  FAQ_ITEMS,
  HERO,
  HONESTY,
  META,
  PRICE_COMPARISON,
  STRUCTURED,
  WHY_SWITCH
} from 'components/pages/convertapi/shared'

const ConvertapiPage = () => (
  <Layout>
    <AlternativeHero {...HERO} />
    <AlternativeWhySwitch {...WHY_SWITCH} />
    <ProductPriceComparison {...PRICE_COMPARISON} />
    <AlternativeComparison {...COMPARISON} />
    <ProductStrengths id='convertapi-strengths' {...HONESTY} />
    <ProductFaq caption={FAQ_CAPTION} questions={toFaqQuestions(FAQ_ITEMS)} />
    <CallToAction id='cta' {...CTA} />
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

export default ConvertapiPage
