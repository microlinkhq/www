import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'
import { setupPrompt } from 'helpers/agent-setup'
import { trackEvent } from 'helpers/gtag'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { ClientAction, ClientLogo } from './client-card'
import { CopyField } from './copy-field'

const HERO_LOGO_SIZE = 56

const labelCss = theme({
  m: 0,
  mb: 2,
  fontSize: 1,
  color: 'black60',
  textAlign: 'left'
})

export const ClientHero = ({ client }) => (
  <Flex
    as='section'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      px: 4,
      pb: SECTION_VERTICAL_SPACING
    })}
  >
    <ClientLogo client={client} size={HERO_LOGO_SIZE} />
    <Heading
      css={theme({ mt: 3, maxWidth: layout.normal, textAlign: 'center' })}
    >
      Microlink for {client.label}
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({ pt: [3, 3, 4, 4], maxWidth: layout.small })}
    >
      Screenshots, PDFs, Markdown and data from any URL, right in {client.label}
      . Sign in once, no API key.
    </Caption>
    <Flex
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        mt: [4, 4, 5, 5],
        width: '100%',
        maxWidth: layout.small
      })}
    >
      <Box css={theme({ width: '100%', textAlign: 'center' })}>
        <ClientAction client={client} />
      </Box>
      <Box css={theme({ width: '100%' })}>
        <Text css={labelCss}>Or paste this into {client.label}:</Text>
        <CopyField
          label={`Microlink setup prompt for ${client.label}`}
          value={setupPrompt(client.path)}
          onCopy={() =>
            trackEvent('integrations setup prompt', {
              client: client.id,
              action: 'copy'
            })}
        />
      </Box>
    </Flex>
  </Flex>
)
