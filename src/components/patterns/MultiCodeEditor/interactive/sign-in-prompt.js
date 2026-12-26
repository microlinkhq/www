import React from 'react'

import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'
import { DashboardLink, SignupLink } from 'components/patterns/SignupLink'
import { theme } from 'theme'

const CTA = 'code-example'

const PlansLink = () => <Link href='/#pricing'>see the plans</Link>

const FreeKeyLink = () => (
  <SignupLink cta={CTA} component={Link}>
    create a free one
  </SignupLink>
)

export const SignInPrompt = ({ paidPlan, ...props }) => (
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
      This example needs {paidPlan ? 'a paid plan' : 'an API key'}.{' '}
      <DashboardLink cta={CTA}>Sign in</DashboardLink> to run it on your
      account, or {paidPlan ? <PlansLink /> : <FreeKeyLink />}.
    </Text>
  </Flex>
)
