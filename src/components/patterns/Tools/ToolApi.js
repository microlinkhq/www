import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'
import ArrowLink from 'components/patterns/ArrowLink'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'

export const ToolApi = ({
  title,
  caption,
  mqlCode,
  docsHref,
  docsLabel = 'Read the docs',
  height = 120,
  maxWidth = layout.small,
  titlePx = [3, 0]
}) => (
  <Box
    as='section'
    id='api'
    css={theme({
      py: SECTION_VERTICAL_SPACING,
      width: '100%',
      maxWidth,
      mx: 'auto'
    })}
  >
    <Subhead css={theme({ px: titlePx })}>{title}</Subhead>
    <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
      {caption}
    </Caption>
    <Flex
      css={theme({
        pt: [4, 4, 5, 5],
        px: [2, 0],
        justifyContent: 'center',
        '& > div, & > div > div:first-child': { width: '100%' }
      })}
    >
      <MultiCodeEditorInteractive height={height} mqlCode={mqlCode} />
    </Flex>
    <Flex css={theme({ pt: 4, justifyContent: 'center', fontSize: 2 })}>
      <ArrowLink href={docsHref}>{docsLabel}</ArrowLink>
    </Flex>
  </Box>
)
