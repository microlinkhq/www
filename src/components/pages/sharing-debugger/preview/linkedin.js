import React from 'react'
import { theme, layout } from 'theme'
import Image from 'components/elements/Image/Image'
import Text from 'components/elements/Text'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'

import { THUMBNAIL_MAX_WIDTH } from 'helpers/linkedin-post-inspector'
import { getTitle, getHostname, getImageUrl } from './utils'

export const isThumbnail = metadata => {
  const width = metadata?.image?.width
  return Boolean(width) && width < THUMBNAIL_MAX_WIDTH
}

const CardText = ({ title, hostname }) => (
  <Box css={theme({ p: 3, bg: 'white', minWidth: 0 })}>
    <Text
      css={theme({
        fontWeight: 'bold',
        fontSize: '14px',
        color: 'black',
        mb: '4px',
        fontFamily: 'sans',
        overflow: 'hidden',
        overflowWrap: 'break-word'
      })}
    >
      {title}
    </Text>
    <Text
      css={theme({
        color: 'black60',
        fontSize: '12px',
        fontFamily: 'sans'
      })}
    >
      {hostname || 'No domain found'}
    </Text>
  </Box>
)

export const LinkedInPreview = ({ metadata }) => {
  const title = getTitle(metadata)
  const hostname = getHostname(metadata)
  const thumbnail = isThumbnail(metadata)

  return (
    <Flex
      css={theme({
        flexDirection: thumbnail ? 'row' : 'column',
        alignItems: thumbnail ? 'center' : 'stretch',
        border: 1,
        borderRadius: '12px',
        overflow: 'hidden',
        borderColor: 'black10',
        bg: 'white',
        maxWidth: ['100%', layout.small],
        mx: 'auto',
        px: thumbnail ? 0 : [2, 0]
      })}
    >
      <Box
        css={theme({
          flexShrink: 0,
          height: thumbnail ? '96px' : ['200px', '310px'],
          width: thumbnail ? '96px' : '100%',
          bg: 'white'
        })}
      >
        <Image
          src={getImageUrl(metadata)}
          alt={title}
          css={theme({
            width: '100%',
            height: '100%',
            objectFit: thumbnail ? 'cover' : 'scale-down',
            display: 'block'
          })}
        />
      </Box>
      <CardText title={title} hostname={hostname} />
    </Flex>
  )
}
