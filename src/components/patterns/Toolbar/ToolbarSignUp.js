import { Button } from 'components/elements/Button/Button'
import { SignupLink } from 'components/patterns/SignupLink'
import React from 'react'

export const SIGN_UP_LABEL = 'Start for free'

const ToolbarSignUp = ({ ctaLocation, ...props }) => (
  <SignupLink
    component={Button}
    as='a'
    cta={`${ctaLocation}:sign-up`}
    data-event-location='Toolbar'
    data-event-name={SIGN_UP_LABEL}
    {...props}
  >
    {SIGN_UP_LABEL}
  </SignupLink>
)

export default ToolbarSignUp
