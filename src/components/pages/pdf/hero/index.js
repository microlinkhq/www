import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { STORY_LAYOUT } from 'components/patterns/ProductStory/shared'
import { HeroIntro } from './intro'
import { PdfBrowser } from './pdf-browser'

export const Hero = function Hero ({ onRequestTiming }) {
  return (
    <Flex
      id='hero'
      as='section'
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        pt: [3, 3, 1, 0],
        pb: [4, 4, 5, 5],
        px: [2, 3, 4, 5]
      })}
    >
      <Flex
        css={theme({
          width: '100%',
          maxWidth: STORY_LAYOUT.maxWidth,
          mx: 'auto',
          flexDirection: ['column', 'column', 'column', 'row'],
          alignItems: ['center', 'center', 'center', 'stretch'],
          gap: STORY_LAYOUT.gap
        })}
      >
        <HeroIntro />
        <Flex
          css={theme({
            width: ['100%', '100%', '100%', STORY_LAYOUT.mainWidth],
            minWidth: 0,
            pt: [4, 4, 5, 0],
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          })}
        >
          <Box
            css={theme({
              display: 'flex',
              flexDirection: 'column',
              maxWidth: ['100%', '95%', '85%', '100%'],
              width: ['100%', '95%', '85%', '100%'],
              minWidth: 0,
              position: 'relative'
            })}
          >
            <PdfBrowser onRequestTiming={onRequestTiming} />
          </Box>
        </Flex>
      </Flex>
    </Flex>
  )
}
