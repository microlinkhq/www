'use strict'

const debug = require('debug-logfmt')('data:providers:formats')
const { default: pMap } = require('p-map')
const createClient = require('microlink.io')
const { sortBy } = require('lodash')
const { default: mime } = require('mime')
const path = require('path')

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
  const results = formats.flatMap(format =>
    DETECTION_FIELDS.map(field => format[field]).filter(
      result => result !== undefined
    )
  )
  const detected = results.filter(Boolean).length
  const result = (detected / results.length) * 100
  return { score: `${Math.round(result * 100) / 100}%` }
}

const getFileType = fileUrl => {
  const contentType = mime.getType(fileUrl) || 'application'
  const [type] = contentType.split('/')
  return type
}

const isDetected = value => value != null

const extractTypeOf = type => (MEASURED_TYPES.includes(type) ? type : 'url')

const toFormat = (fileUrl, file) => {
  const type = getFileType(fileUrl)
  const format = {
    url: fileUrl,
    extension: path.extname(fileUrl).substring(1),
    type
  }

  if (MEASURED_TYPES.includes(type) || isDetected(file.size)) {
    format.size = isDetected(file.size)
  }

  const isVisual = VISUAL_TYPES.includes(type)
  if (isVisual || isDetected(file.height)) {
    format.height = isDetected(file.height)
  }
  if (isVisual || isDetected(file.width)) {
    format.width = isDetected(file.width)
  }
  if (type === 'image') format.palette = isDetected(file.palette)
  if (TIMED_TYPES.includes(type) || isDetected(file.duration)) {
    format.duration = isDetected(file.duration)
  }

  return format
}

const collectFormats = async () => {
  const urls = await fileUrls()

  const result = await pMap(
    urls,
    async fileUrl => {
      try {
        const { data, response } = await microlink.request(
          `https://compose-html.vercel.app/?body=${fileUrl}`,
          {
            data: {
              file: {
                selector: 'body',
                type: extractTypeOf(getFileType(fileUrl))
              }
            },
            ttl: 'max',
            filter: 'file',
            prerender: false,
            palette: true
          }
        )

        const format = toFormat(fileUrl, data.file)
        debug(response.url, '→', format)
        return format
      } catch (err) {
        debug.error(fileUrl, {
          code: err.code,
          status: err.statusCode,
          message: err.message
        })
        return null
      }
    },
    { concurrency: 4 }
  )

  const validResults = result.filter(Boolean)
  return [getConfidence(validResults), sortBy(validResults, 'extension')]
}

module.exports = () =>
  require('../create-provider').fromCode(collectFormats, { dist: DIST })

module.exports.dist = DIST
module.exports.getFileType = getFileType
module.exports.toFormat = toFormat
module.exports.getConfidence = getConfidence
module.exports.collectFormats = collectFormats
