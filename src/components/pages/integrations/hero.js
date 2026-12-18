import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'
import { MCP_SERVER_URL, SETUP_PROMPT } from 'helpers/agent-setup'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { CopyField } from './copy-field'
import { trackSetupPromptCopy } from './shared'

export const Hero = () => (
  <Flex
    as='section'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      px: 4,
      pb: SECTION_VERTICAL_SPACING
    })}
  >
    <Heading
      css={theme({
        mt: [3, 3, 0, 0],
        maxWidth: layout.normal,
        textAlign: 'center'
      })}
    >
      The MCP connector for the live web
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({ pt: [3, 3, 4, 4], maxWidth: layout.small })}
    >
      Paste this into Claude, ChatGPT, Perplexity or any agent. It sets itself
      up.
    </Caption>
    <Box
      css={theme({ mt: [4, 4, 5, 5], width: '100%', maxWidth: layout.small })}
    >
      <CopyField
        label='Microlink setup prompt'
        value={SETUP_PROMPT}
        onCopy={trackSetupPromptCopy}
      />
    </Box>
    <Text
      css={theme({
        pt: 3,
        fontSize: 1,
        color: 'black60',
        textAlign: 'center',
        maxWidth: layout.small
      })}
    >
      Sign in once, no API key. The server is <code>{MCP_SERVER_URL}</code>.
    </Text>
  </Flex>
)
