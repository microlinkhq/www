import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'
import ArrowLink from 'components/patterns/ArrowLink'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import { EXAMPLES } from './shared'

const API_EXAMPLE = EXAMPLES.at(-1)

export const VideoApi = () => (
  <Box
    as='section'
    id='api'
    css={theme({
      py: SECTION_VERTICAL_SPACING,
      width: '100%',
      maxWidth: layout.small,
      mx: 'auto'
    })}
  >
    <Subhead>Video downloader API</Subhead>
    <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
      This page is one API call. Send a link with <b>video</b> enabled and get
      back the file URL, size, duration and dimensions as JSON.
    </Caption>
    <Flex
      css={theme({
        pt: [4, 4, 5, 5],
        px: [2, 0],
        justifyContent: 'center',
        '& > div, & > div > div:first-child': { width: '100%' }
      })}
    >
      <MultiCodeEditorInteractive
        height={120}
        mqlCode={{ url: API_EXAMPLE.url, video: true }}
      />
    </Flex>
    <Flex css={theme({ pt: 4, justifyContent: 'center', fontSize: 2 })}>
      <ArrowLink href='/docs/api/parameters/video'>Read the docs</ArrowLink>
    </Flex>
  </Box>
)
