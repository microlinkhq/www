import React from 'react'

import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'
import { DashboardLink, SignupLink } from 'components/patterns/SignupLink'
import { theme } from 'theme'

const CTA = 'code-example'

export const SignInPrompt = props => (
  <Flex
    css={theme({
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      px: 3
    })}
    {...props}
  >
    <Text
      as='p'
      css={theme({
        m: 0,
        textAlign: 'center',
        fontFamily: 'sans',
        whiteSpace: 'normal'
      })}
    >
      This example needs an API key.{' '}
      <DashboardLink cta={CTA}>Sign in</DashboardLink> to run it on your
      account, or{' '}
      <SignupLink cta={CTA} component={Link}>
        create a free one
      </SignupLink>
      .
    </Text>
  </Flex>
)
