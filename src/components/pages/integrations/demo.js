import React, { useEffect, useRef, useState } from 'react'

import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import Video from 'components/elements/Video/Video'
import Block from 'components/patterns/Block/Block'
import { prefersReducedMotion } from 'helpers/reduced-motion'
import { SECTION_VERTICAL_SPACING, theme } from 'theme'

import { DEMO_VIDEO_URL } from './constants'

export const DemoVideo = () => {
  const videoRef = useRef(null)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const isReduced = prefersReducedMotion()
    setReduced(isReduced)
    if (isReduced) videoRef.current.pause()
  }, [])

  return (
    <Video
      ref={videoRef}
      src={DEMO_VIDEO_URL}
      title='Microlink MCP in action'
      autoPlay={!reduced}
      controls={reduced}
      css={theme({
        width: ['100%', '100%', '100%', '50%'],
        mt: [3, 3, 4, 0],
        maxWidth: ['100%', '100%', '750px', '900px'],
        borderRadius: 3,
        boxShadow: '0 32px 80px rgba(0,0,0,0.1), 0 8px 24px rgba(0,0,0,0.1)'
      })}
    />
  )
}

export const Demo = () => (
  <Block
    forwardedAs='section'
    id='demo'
    flexDirection='column'
    css={theme({
      px: 4,
      py: SECTION_VERTICAL_SPACING,
      width: '100%',
      bg: 'pinky',
      borderTop: 1,
      borderTopColor: 'black10',
      borderBottom: 1,
      borderBottomColor: 'black10'
    })}
  >
    <Flex
      css={theme({
        flexDirection: ['column', 'column', 'column', 'row'],
        alignItems: 'center',
        justifyContent: 'center',
        gap: [0, 0, 0, 5],
        width: '100%'
      })}
    >
      <Flex
        css={theme({
          flexDirection: 'column',
          alignItems: ['center', 'center', 'center', 'flex-start'],
          flex: '1 1 auto',
          minWidth: 0
        })}
      >
        <Subhead
          css={theme({
            mb: 3,
            textAlign: ['center', 'center', 'center', 'left']
          })}
          variant='gradient'
        >
          Ask. Get. Done.
        </Subhead>
        <Text
          css={theme({
            fontSize: [1, 2, 2, 3],
            textAlign: ['center', 'center', 'center', 'left']
          })}
        >
          Use the Microlink API through natural language.
        </Text>
        <Text
          css={theme({
            mt: 3,
            fontSize: [0, 1, 1, 2],
            textAlign: ['center', 'center', 'center', 'left'],
            maxWidth: '600px',
            color: 'black60'
          })}
        >
          Tell your AI what you need. It screenshots, scrapes, converts, and
          extracts, straight from the live web. Type a request. Get a result.
        </Text>
      </Flex>
      <DemoVideo />
    </Flex>
  </Block>
)
