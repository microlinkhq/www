import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import { SignupLink } from 'components/patterns/SignupLink'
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
      columnGap: 3,
      rowGap: 3,
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center'
    })}
  >
    <SignupLink component={Button} as='a' variant='featured' cta='home:hero'>
      Start for free
    </SignupLink>
    <ConnectMenu />
  </Flex>
)
