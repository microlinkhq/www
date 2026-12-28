import React from 'react'
import { colors, layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { PlaygroundSection, ToolCard } from 'components/patterns/ToolPlayground'

export const Playground = () => (
  <PlaygroundSection
    accent={colors.orange7}
    caption='No setup and no key. Paste any URL into the free Website to Markdown tool, pick the options, then copy or download the Markdown.'
  >
    <Flex
      css={theme({
        width: '100%',
        justifyContent: 'center',
        maxWidth: layout.large,
        pt: 4,
        gap: [4, 4, 4, 4],
        flexDirection: ['column', 'column', 'row', 'row'],
        alignItems: ['center', 'center', 'center', 'center']
      })}
    >
      <Box css={theme({ width: '100%' })}>
        <ToolCard href='/tools/url-to-markdown' />
      </Box>
    </Flex>
  </PlaygroundSection>
)
