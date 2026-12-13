const NOTE = '♪'

const MIN_NOTES = 4

const SOUND_TAG = /\\?\[[^\]]*\\?\]/g

const LINE_BOUNDARY = /\s*♪\s*♪\s*/

const EDGE_NOTES = /^[\s♪]+|[\s♪]+$/g

const isCaptionTranscript = text =>
  !text.includes('\n') && text.split(NOTE).length - 1 >= MIN_NOTES

export const formatTranscript = text => {
  if (typeof text !== 'string' || !isCaptionTranscript(text)) return text
  return text
    .replace(SOUND_TAG, '')
    .split(LINE_BOUNDARY)
    .map(line => line.replace(EDGE_NOTES, ''))
    .filter(Boolean)
    .join('\n')
}
