import { contactsQuery, toContacts } from './contacts'
import { IMAGES_QUERY } from './image-extractor'
import microlink from './microlink'

export const DATA_KINDS = ['emails', 'phones', 'links', 'images']
export const METADATA = 'metadata'
export const KINDS = [...DATA_KINDS, METADATA]

const LINKS_RULE = { selectorAll: 'a', attr: 'href', type: 'url' }

const METADATA_FIELDS = [
  'title',
  'description',
  'author',
  'publisher',
  'date',
  'lang',
  'url',
  'image',
  'logo'
]

const rulesFor = countries => ({
  ...contactsQuery(countries).data,
  links: LINKS_RULE,
  ...IMAGES_QUERY.data
})

const pick = (object, keys) =>
  Object.fromEntries(keys.map(key => [key, object[key]]))

export const kindsOf = value => {
  const names = String(value).split(',')
  return KINDS.filter(kind => names.includes(kind))
}

export const scrapeQuery = (kinds, countries = []) => {
  const dataKinds = DATA_KINDS.filter(kind => kinds.includes(kind))
  return {
    ...(dataKinds.length > 0 && {
      data: pick(rulesFor(countries), dataKinds)
    }),
    ...(!kinds.includes(METADATA) && { meta: false })
  }
}

const uniqueByUrl = images => [
  ...new Map(images.map(image => [image.url, image])).values()
]

export const toScrapedPage = data => ({
  ...toContacts(data),
  links: [...new Set(data?.links ?? [])],
  images: uniqueByUrl((data?.images ?? []).filter(image => image?.url)),
  metadata: METADATA_FIELDS.filter(field => data?.[field]).map(field => ({
    field,
    value: data[field].url ?? data[field]
  }))
})

export const scrapePage = async (url, countries) => {
  const { data } = await microlink.request(url, scrapeQuery(KINDS, countries))
  return { ...toScrapedPage(data), countries, pageUrl: url }
}
