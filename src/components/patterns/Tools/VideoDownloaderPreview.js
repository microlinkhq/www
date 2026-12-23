import React from 'react'
import { Play } from 'lucide-react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { PreviewCard } from './PreviewCard'

const PLAY_ICON_SIZE = 18
const PLAYED_FRACTION = '38%'

const VideoDownloaderPreview = () => (
  <PreviewCard>
    <Flex
      css={theme({
        position: 'relative',
        aspectRatio: '16 / 9',
        bg: 'black',
        color: 'white',
        alignItems: 'center',
        justifyContent: 'center'
      })}
    >
      <Play size={PLAY_ICON_SIZE} fill='currentColor' aria-hidden />
      <Box
        css={theme({
          position: 'absolute',
          left: 2,
          right: 2,
          bottom: 2,
          height: '3px',
          borderRadius: 1,
          bg: 'white20'
        })}
      >
        <Box
          css={theme({
            width: PLAYED_FRACTION,
            height: '100%',
            borderRadius: 1,
            bg: 'white'
          })}
        />
      </Box>
    </Flex>
    <Flex
      css={theme({
        px: 2,
        py: 2,
        alignItems: 'center',
        gap: 2
      })}
    >
      <Text
        css={theme({
          fontSize: 0,
          fontWeight: 'bold',
          textTransform: 'uppercase',
          bg: 'secondary',
          color: 'white',
          borderRadius: 1,
          px: 2,
          py: 1
        })}
      >
        Download MP4
      </Text>
      <Text css={theme({ fontSize: 0, color: 'link' })}>Open the file ›</Text>
    </Flex>
  </PreviewCard>
)

export default VideoDownloaderPreview
