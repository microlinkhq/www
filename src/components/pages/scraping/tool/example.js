import { KINDS, toScrapedPage } from 'helpers/scrape-page'
import data from './example.json'

export const EXAMPLE_KINDS = KINDS

export const EXAMPLE_RESULT = {
  ...toScrapedPage(data),
  countries: [],
  pageUrl: data.url
}
