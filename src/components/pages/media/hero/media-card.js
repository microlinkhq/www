import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { CopyButton } from 'components/pages/design-md/copy'
import { Mono } from 'components/pages/design-md/shared'
import { aspectRatioOf } from 'components/pages/video-downloader/result'
import { ACCENT } from '../shared'
import { fileDetails } from './media-files'

const VIDEO_MAX_HEIGHT = ['200px', '220px', '240px', '240px']
const ARTWORK_HEIGHT = ['64px', '80px', '96px', '96px']
const ARTWORK_MAX_WIDTH = '184px'

const VideoPlayer = ({ file, poster, title }) => (
  <Box
    as='video'
    controls
    playsInline
    preload={poster ? 'none' : 'metadata'}
    src={file.url}
    poster={poster}
    aria-label={title || 'Video file'}
    css={theme({
      display: 'block',
      width: '100%',
      maxHeight: VIDEO_MAX_HEIGHT,
      bg: 'black',
      borderRadius: 3,
      aspectRatio: aspectRatioOf(file),
      objectFit: 'contain'
    })}
  />
)

const AudioPlayer = ({ file, artwork, title }) => (
  <Flex
    css={theme({
      flexDirection: ['column', 'row'],
      alignItems: ['flex-start', 'center'],
      gap: 3,
      minWidth: 0
    })}
  >
    {artwork && (
      <Box
        as='img'
        src={artwork}
        alt=''
        loading='lazy'
        css={theme({
          flexShrink: 0,
          height: ARTWORK_HEIGHT,
          maxWidth: ARTWORK_MAX_WIDTH,
          objectFit: 'cover',
          borderRadius: 3,
          border: 1,
          borderColor: 'black10'
        })}
      />
    )}
    <Box
      as='audio'
      controls
      preload='none'
      src={file.url}
      aria-label={title || 'Audio file'}
      css={theme({
        display: 'block',
        alignSelf: ['stretch', 'center'],
        width: '100%',
        flex: ['0 0 auto', '1 1 auto'],
        minWidth: 0
      })}
    />
  </Flex>
)

const Detail = ({ label, value }) => (
  <Flex css={theme({ flexDirection: 'column', gap: 1, minWidth: 0 })}>
    <Mono as='dt'>{label}</Mono>
    <Text as='dd' css={theme({ m: 0, color: 'black', fontWeight: 'bold' })}>
      {value}
    </Text>
  </Flex>
)

const Details = ({ file }) => (
  <Box
    as='dl'
    css={theme({
      display: 'flex',
      flexWrap: 'wrap',
      columnGap: 4,
      rowGap: 3,
      m: 0,
      pt: 3
    })}
  >
    {fileDetails(file).map(([label, value]) => (
      <Detail key={label} label={label} value={value} />
    ))}
  </Box>
)

const FileUrl = ({ url, fields }) => (
  <Flex
    css={theme({
      mt: 3,
      px: 3,
      py: 2,
      columnGap: 3,
      rowGap: 1,
      alignItems: 'center',
      flexWrap: ['wrap', 'nowrap'],
      bg: 'gray0',
      border: 1,
      borderColor: 'black10',
      borderRadius: 3,
      minWidth: 0
    })}
  >
    <Mono css={theme({ flex: ['1 1 auto', '0 0 auto'], color: ACCENT })}>
      {fields.map(field => `${field}.url`).join(', ')}
    </Mono>
    <Box
      as='a'
      href={url}
      target='_blank'
      rel='noopener noreferrer'
      css={theme({
        order: [1, 0],
        flex: ['1 0 100%', '1 1 auto'],
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        fontFamily: 'mono',
        fontSize: 0,
        color: 'link',
        textDecoration: 'none'
      })}
    >
      {url}
    </Box>
    <CopyButton value={url} label='file URL' css={theme({ flexShrink: 0 })}>
      <Mono>Copy</Mono>
    </CopyButton>
  </Flex>
)

export const MediaCard = ({ entry, result }) => {
  const { file, fields, player } = entry
  const artwork = result.image?.url
  return (
    <Box as='article' css={theme({ minWidth: 0 })}>
      {player === 'video'
        ? (
          <VideoPlayer file={file} poster={artwork} title={result.title} />
          )
        : (
          <AudioPlayer file={file} artwork={artwork} title={result.title} />
          )}
      <FileUrl url={file.url} fields={fields} />
      <Details file={file} />
    </Box>
  )
}

export const MediaHeading = ({ result }) => {
  const source = [result.publisher, result.author]
    .filter(Boolean)
    .filter((name, index, names) => names.indexOf(name) === index)
    .join(' · ')
  if (!result.title && !source) return null
  return (
    <Box css={theme({ pb: 3, minWidth: 0 })}>
      {source && <Mono as='p'>{source}</Mono>}
      {result.title && (
        <Text
          as='h3'
          css={theme({
            pt: 1,
            color: 'black',
            fontWeight: 'bold',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          })}
        >
          {result.title}
        </Text>
      )}
    </Box>
  )
}
