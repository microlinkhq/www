import React from 'react'

import { Button } from 'components/elements/Button/Button'
import { SignupLink } from 'components/patterns/SignupLink'

export const SignupButton = props => (
  <SignupLink
    {...props}
    component={Button}
    as='a'
    forwardedAs={undefined}
    variant='featured'
  />
)

export default SignupButton
