import Flex from 'components/elements/Flex'
import { SignupButton } from 'components/patterns/SignupButton'
import { theme } from 'theme'
import React from 'react'

import { ConnectMenu } from './connect-menu'

const ACTIONS_LAYER = 40

export const HeroActions = () => (
  <Flex
    css={theme({
      position: 'relative',
      zIndex: ACTIONS_LAYER,
      pt: 4,
      pb: 2,
      columnGap: [2, 3],
      rowGap: 3,
      flexWrap: 'wrap',
      alignItems: 'stretch',
      justifyContent: 'center'
    })}
  >
    <SignupButton cta='home:hero'>Start for free</SignupButton>
    <ConnectMenu compact />
  </Flex>
)
