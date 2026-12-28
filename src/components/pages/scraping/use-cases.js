import React from 'react'

import { Subhead } from 'components/patterns/ProductStory'
import { ProductUseCases } from 'components/patterns/UseCaseStory/hub/product-use-cases'

const USE_CASES = [
  'scraping/website-to-json',
  'scraping/product-prices',
  'scraping/tables-and-lists',
  'scraping/javascript-rendered-pages',
  'scraping/page-api-data',
  'scraping/load-more-and-pagination'
]

export const UseCases = () => (
  <ProductUseCases
    vertical='scraping'
    slugs={USE_CASES}
    title={<Subhead>Web scraping, in practice.</Subhead>}
    caption='One job per page, with the rules that do it, code to paste, and the limits to plan for.'
  />
)
