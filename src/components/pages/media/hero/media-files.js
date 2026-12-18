import { MEDIA_KINDS } from './media-options'

const AUDIO_TYPES = new Set([
  'aac',
  'flac',
  'm4a',
  'mp3',
  'oga',
  'ogg',
  'opus',
  'wav',
  'weba'
])

const SECONDS_PER_MINUTE = 60
const SECONDS_PER_HOUR = 3600

const twoDigits = value => String(value).padStart(2, '0')

export const formatDuration = seconds => {
  if (!Number.isFinite(seconds) || seconds <= 0) return undefined
  const total = Math.round(seconds)
  const hours = Math.floor(total / SECONDS_PER_HOUR)
  const minutes = Math.floor((total % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE)
  const rest = twoDigits(total % SECONDS_PER_MINUTE)
  return hours > 0
    ? `${hours}:${twoDigits(minutes)}:${rest}`
    : `${minutes}:${rest}`
}

const playerOf = (field, file) =>
  field === 'audio' || AUDIO_TYPES.has(file.type) ? 'audio' : 'video'

const addField = (files, field, file) => {
  const sameFile = files.find(entry => entry.file.url === file.url)
  if (!sameFile) {
    return [...files, { fields: [field], file, player: playerOf(field, file) }]
  }
  return files.map(entry =>
    entry === sameFile ? { ...entry, fields: [...entry.fields, field] } : entry
  )
}

export const mediaFiles = (result, kinds = MEDIA_KINDS) =>
  kinds.reduce(
    (files, field) =>
      result[field]?.url ? addField(files, field, result[field]) : files,
    []
  )

const dimensionsOf = ({ width, height }) =>
  width > 0 && height > 0 ? `${width}×${height}` : undefined

export const fileDetails = file =>
  [
    ['Type', file.type?.toUpperCase()],
    ['Size', file.size_pretty],
    ['Duration', formatDuration(file.duration)],
    ['Dimensions', dimensionsOf(file)]
  ].filter(([, value]) => value)
