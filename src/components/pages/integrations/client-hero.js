import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'
import { setupPrompt } from 'helpers/agent-setup'
import { trackEvent } from 'helpers/gtag'
import { LISTING_ONE_LINER } from 'helpers/integrations-manifest'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { CopyField } from './copy-field'
import { LogoLockup } from './logo-lockup'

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
    <LogoLockup client={client} />
    <Heading
      css={theme({ mt: 4, maxWidth: layout.normal, textAlign: 'center' })}
    >
      Microlink for {client.label}
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({ pt: [3, 3, 4, 4], maxWidth: layout.small })}
    >
      Let {client.label} use the web: {LISTING_ONE_LINER}
    </Caption>
    <Box
      css={theme({ mt: [4, 4, 5, 5], width: '100%', maxWidth: layout.small })}
    >
      <Text
        css={theme({
          m: 0,
          mb: 2,
          fontSize: 1,
          color: 'black60',
          textAlign: 'left'
        })}
      >
        Paste this into {client.label}
      </Text>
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
)
