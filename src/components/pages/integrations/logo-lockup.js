import React from 'react'

import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import MicrolinkLogo from 'components/logos/Microlink'
import { theme } from 'theme'

import { ClientLogo } from './client-card'

const LOCKUP_LOGO_SIZE = 56

export const LogoLockup = ({ client }) => (
  <Flex
    aria-hidden='true'
    css={theme({ alignItems: 'center', justifyContent: 'center', gap: 3 })}
  >
    <MicrolinkLogo
      width={`${LOCKUP_LOGO_SIZE}px`}
      height={`${LOCKUP_LOGO_SIZE}px`}
    />
    <Text as='span' css={theme({ color: 'black40', fontSize: 3 })}>
      ×
    </Text>
    <ClientLogo client={client} size={LOCKUP_LOGO_SIZE} />
  </Flex>
)
