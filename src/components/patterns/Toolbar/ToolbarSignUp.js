import { SignupButton } from 'components/patterns/SignupButton'
import React from 'react'

const SIGN_UP_LABEL = 'Start for free'

const ToolbarSignUp = ({ ctaLocation, ...props }) => (
  <SignupButton
    cta={`${ctaLocation}:sign-up`}
    data-event-location='Toolbar'
    data-event-name={SIGN_UP_LABEL}
    {...props}
  >
    {SIGN_UP_LABEL}
  </SignupButton>
)

export default ToolbarSignUp
