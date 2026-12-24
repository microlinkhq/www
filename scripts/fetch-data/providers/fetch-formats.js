'use strict'

const debug = require('debug-logfmt')('data:providers:formats')
const { default: pMap } = require('p-map')
const createClient = require('microlink.io')
const { sortBy } = require('lodash')
const { default: mime } = require('mime')
const path = require('path')

const { concurrencyFor, retryRateLimited } = require('../api-limits')

const MICROLINK_CDN_URL = 'https://cdn.microlink.io/file-examples'
const DIST = path.resolve(__dirname, '../../../data/formats.json')

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const fileUrls = async () =>
  (await fetch(`${MICROLINK_CDN_URL}/index.json`).then(res => res.json())).map(
    file => `${MICROLINK_CDN_URL}/${file}`
  )

const DETECTION_FIELDS = ['size', 'height', 'width', 'palette', 'duration']
const VISUAL_TYPES = ['image', 'video']
const TIMED_TYPES = ['audio', 'video']
const MEASURED_TYPES = ['image', 'video', 'audio']

const getConfidence = formats => {
  const outcomes = formats.flatMap(format =>
    DETECTION_FIELDS.map(field => format[field]).filter(
      outcome => outcome !== undefined
    )
  )
  if (outcomes.length === 0) return { score: '0%' }
  const detected = outcomes.filter(Boolean).length
  const percentage = (detected / outcomes.length) * 100
  return { score: `${Math.round(percentage * 100) / 100}%` }
}

const getFileType = fileUrl => {
  const contentType = mime.getType(fileUrl) || 'application'
  const [type] = contentType.split('/')
  return type
}

const isDetected = value => value != null

const TARGET_UNREACHABLE = 424
const RATE_LIMITED = 429
const SERVER_ERROR = 500
const ACCOUNT_ERRORS = ['EAUTH', 'EPRO', 'ETTL']

const isUnrelatedToFile = ({ code, statusCode }) =>
  statusCode === undefined ||
  statusCode === TARGET_UNREACHABLE ||
  statusCode === RATE_LIMITED ||
  statusCode >= SERVER_ERROR ||
  ACCOUNT_ERRORS.includes(code)

const requestOptions = type => ({
  ...(TIMED_TYPES.includes(type) && { video: true, audio: true }),
  ...(type === 'image' && { palette: true }),
  ttl: 'max'
})

const mediaOf = (type, data) => {
  const keys = TIMED_TYPES.includes(type) ? [type, ...TIMED_TYPES] : [type]
  return keys.map(key => data[key]).find(Boolean)
}

const toFormat = (fileUrl, measured) => {
  const media = measured ?? {}
  const type = getFileType(fileUrl)
  const format = {
    url: fileUrl,
    extension: path.extname(fileUrl).substring(1),
    type
  }

  if (MEASURED_TYPES.includes(type)) format.size = isDetected(media.size)
  if (VISUAL_TYPES.includes(type)) {
    format.height = isDetected(media.height)
    format.width = isDetected(media.width)
  }
  if (type === 'image') format.palette = isDetected(media.palette)
  if (TIMED_TYPES.includes(type)) format.duration = isDetected(media.duration)

  return format
}

const UNREAD = { data: {} }

const requestFile = (fileUrl, type) =>
  retryRateLimited(() =>
    microlink.request(fileUrl, requestOptions(type))
  ).catch(err => {
    debug.error(fileUrl, {
      code: err.code,
      status: err.statusCode,
      message: err.message
    })
    return isUnrelatedToFile(err) ? null : UNREAD
  })

const collectFormats = async () => {
  const urls = await fileUrls()

  const result = await pMap(
    urls,
    async fileUrl => {
      const type = getFileType(fileUrl)
      const answer = await requestFile(fileUrl, type)
      if (!answer) return null
      const format = toFormat(fileUrl, mediaOf(type, answer.data))
      debug(fileUrl, '→', format)
      return format
    },
    { concurrency: concurrencyFor(process.env.MICROLINK_API_KEY) }
  )

  const formats = result.filter(Boolean)
  return [getConfidence(formats), sortBy(formats, 'extension')]
}

module.exports = () =>
  require('../create-provider').fromCode(collectFormats, { dist: DIST })

module.exports.dist = DIST
module.exports.getFileType = getFileType
module.exports.toFormat = toFormat
module.exports.getConfidence = getConfidence
module.exports.collectFormats = collectFormats
