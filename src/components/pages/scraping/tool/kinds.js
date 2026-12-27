import { toCsv } from 'helpers/csv'
import { isInline } from 'helpers/image-extractor'

const count = (total, one, many) =>
  `${total.toLocaleString('en-US')} ${total === 1 ? one : many}`

const INLINE_IMAGE_LABEL = 'Image inside the page'

const toItem = value => ({ value })

const dimensionsOf = ({ width, height }) =>
  width && height && `${width} × ${height}`

const imageDetail = image =>
  [image.type?.toUpperCase(), dimensionsOf(image), image.size_pretty]
    .filter(Boolean)
    .join(' · ')

const toImageItem = image => ({
  value: image.url,
  ...(isInline(image.url) && { label: INLINE_IMAGE_LABEL }),
  detail: imageDetail(image),
  thumbnail: image.url
})

const single = column => values =>
  toCsv(
    [column],
    values.map(value => [value])
  )

const IMAGE_COLUMNS = ['url', 'type', 'width', 'height', 'size']

const LISTS = {
  emails: {
    label: 'Emails',
    one: 'email',
    many: 'emails',
    toCsv: single('email'),
    nothing: () =>
      'The page doesn’t show an email address. Try its contact or legal page.'
  },
  phones: {
    label: 'Phones',
    one: 'phone number',
    many: 'phone numbers',
    toCsv: single('phone'),
    nothing: ({ countries }) =>
      countries.length === 0
        ? 'No number on the page starts with +. Choose a phone country and extract again to also find local numbers.'
        : 'No number on the page is valid in the countries you chose.'
  },
  links: {
    label: 'Links',
    one: 'link',
    many: 'links',
    toCsv: single('link'),
    nothing: () => 'The page has no link to another address.'
  },
  images: {
    label: 'Images',
    one: 'image',
    many: 'images',
    toItem: toImageItem,
    toCsv: images =>
      toCsv(
        IMAGE_COLUMNS,
        images.map(image => IMAGE_COLUMNS.map(column => image[column]))
      ),
    nothing: () =>
      'The page has no image files. Pictures drawn as CSS backgrounds or inline SVG don’t show up here.'
  }
}

const toListKind = ([key, { one, many, toItem: itemOf = toItem, ...kind }]) => [
  key,
  {
    ...kind,
    key,
    sizeOf: result => result[key].length,
    summaryOf: result => count(result[key].length, one, many),
    itemsOf: result => result[key].map(itemOf),
    copyLabel: 'Copy all',
    copyOf: result => result[key].map(value => itemOf(value).value).join('\n'),
    toCsvOf: result => kind.toCsv(result[key])
  }
]

export const KIND_DETAILS = {
  ...Object.fromEntries(Object.entries(LISTS).map(toListKind)),
  metadata: {
    key: 'metadata',
    label: 'Metadata',
    sizeOf: result => result.metadata.length,
    summaryOf: result =>
      count(result.metadata.length, 'metadata field', 'metadata fields'),
    itemsOf: result => result.metadata,
    copyLabel: 'Copy JSON',
    copyOf: result =>
      JSON.stringify(
        Object.fromEntries(
          result.metadata.map(({ field, value }) => [field, value])
        ),
        null,
        2
      ),
    nothing: () => 'The page has no title, description or other metadata.'
  }
}

export const summaryOf = (kinds, result) =>
  kinds.map(kind => KIND_DETAILS[kind].summaryOf(result)).join(', ')
