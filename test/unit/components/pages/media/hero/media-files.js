import { describe, expect, test } from 'vitest'

import {
  fileDetails,
  formatDuration,
  mediaFiles
} from '../../../../../../src/components/pages/media/hero/media-files'

const MP4 = {
  url: 'https://cdn.example.com/clip.mp4',
  type: 'mp4',
  size_pretty: '21.2 MB',
  duration: 114,
  width: 1920,
  height: 1080
}

const MP3 = {
  url: 'https://cdn.example.com/episode.mp3',
  type: 'mp3',
  size_pretty: '69.4 MB',
  duration: 4324
}

describe('formatDuration', () => {
  test('reads as a clock', () => {
    expect(formatDuration(114)).toBe('1:54')
    expect(formatDuration(4324)).toBe('1:12:04')
    expect(formatDuration(30.040816)).toBe('0:30')
    expect(formatDuration(59.6)).toBe('1:00')
  })

  test('drops what is not a duration', () => {
    expect(formatDuration(undefined)).toBeUndefined()
    expect(formatDuration(0)).toBeUndefined()
    expect(formatDuration(Number.NaN)).toBeUndefined()
  })
})

describe('mediaFiles', () => {
  test('plays a video file in a video player', () => {
    expect(mediaFiles({ video: MP4, audio: null })).toEqual([
      { fields: ['video'], file: MP4, player: 'video' }
    ])
  })

  test('merges video and audio that point at the same file', () => {
    expect(mediaFiles({ video: MP3, audio: { ...MP3 } })).toEqual([
      { fields: ['video', 'audio'], file: MP3, player: 'audio' }
    ])
  })

  test('merges a field into the file it shares, leaving the others alone', () => {
    const result = { clip: MP4, video: MP3, audio: { ...MP3 } }
    expect(
      mediaFiles(result, ['clip', 'video', 'audio']).map(entry => entry.fields)
    ).toEqual([['clip'], ['video', 'audio']])
  })

  test('keeps different files apart', () => {
    expect(mediaFiles({ video: MP4, audio: MP3 })).toEqual([
      { fields: ['video'], file: MP4, player: 'video' },
      { fields: ['audio'], file: MP3, player: 'audio' }
    ])
  })

  test('plays the audio field in an audio player whatever its type', () => {
    expect(mediaFiles({ audio: MP4 })).toEqual([
      { fields: ['audio'], file: MP4, player: 'audio' }
    ])
  })

  test('reads only the requested kinds', () => {
    expect(mediaFiles({ video: MP4, audio: MP3 }, ['audio'])).toEqual([
      { fields: ['audio'], file: MP3, player: 'audio' }
    ])
    expect(mediaFiles({ video: { type: 'mp4' } })).toEqual([])
  })
})

describe('fileDetails', () => {
  test('lists type, size, duration and dimensions', () => {
    expect(fileDetails(MP4)).toEqual([
      ['Type', 'MP4'],
      ['Size', '21.2 MB'],
      ['Duration', '1:54'],
      ['Dimensions', '1920×1080']
    ])
  })

  test('leaves out what the file does not have', () => {
    expect(fileDetails(MP3)).toEqual([
      ['Type', 'MP3'],
      ['Size', '69.4 MB'],
      ['Duration', '1:12:04']
    ])
  })
})
