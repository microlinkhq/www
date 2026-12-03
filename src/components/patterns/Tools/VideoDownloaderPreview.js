import React from 'react'
import { Play } from 'lucide-react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

const PLAY_ICON_SIZE = 18
const PLAYED_FRACTION = '38%'

const VideoDownloaderPreview = () => (
  <Flex
    css={theme({
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      px: 3
    })}
  >
    <Box
      css={theme({
        width: '100%',
        maxWidth: '260px',
        bg: 'white',
        border: 1,
        borderColor: 'black10',
        borderRadius: 2,
        overflow: 'hidden',
        boxShadow: 2
      })}
    >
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
          justifyContent: 'space-between',
          gap: 2
        })}
      >
        <Text
          css={theme({
            fontSize: 0,
            color: 'black60',
            fontVariantNumeric: 'tabular-nums'
          })}
        >
          1080p · 1:54 · 21.2 MB
        </Text>
        <Text
          css={theme({
            fontSize: 0,
            fontWeight: 'bold',
            bg: 'secondary',
            color: 'white',
            borderRadius: 1,
            px: 2,
            py: 1
          })}
        >
          MP4
        </Text>
      </Flex>
    </Box>
  </Flex>
)

export default VideoDownloaderPreview
