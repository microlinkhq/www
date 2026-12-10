import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

const AVATAR_SIZE = '28px'
const LINE_WIDTHS = ['100%', '64%']

const Line = ({ width }) => (
  <Box css={theme({ width, height: '6px', borderRadius: 1, bg: 'white20' })} />
)

const TweetScreenshotPreview = () => (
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
        bg: 'black',
        borderRadius: 3,
        boxShadow: 2,
        p: 2
      })}
    >
      <Flex css={theme({ alignItems: 'center', gap: 2 })}>
        <Box
          css={theme({
            width: AVATAR_SIZE,
            height: AVATAR_SIZE,
            borderRadius: '50%',
            bg: 'white20',
            flexShrink: 0
          })}
        />
        <Box css={theme({ minWidth: 0 })}>
          <Text
            css={theme({ fontSize: 0, fontWeight: 'bold', color: 'white' })}
          >
            Name
          </Text>
          <Text css={theme({ fontSize: 0, color: 'white60' })}>@handle</Text>
        </Box>
      </Flex>
      <Flex css={theme({ flexDirection: 'column', gap: 2, pt: 2 })}>
        {LINE_WIDTHS.map(width => (
          <Line key={width} width={width} />
        ))}
      </Flex>
      <Flex css={theme({ pt: 2, alignItems: 'center', gap: 2 })}>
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
          Download PNG
        </Text>
      </Flex>
    </Box>
  </Flex>
)

export default TweetScreenshotPreview
