import React from 'react'
import { useLocation } from '@gatsbyjs/reach-router'

import { Link } from 'components/elements/Link'
import ArrowLink from 'components/patterns/ArrowLink'
import {
  trackDashboardClick,
  trackSignupClick,
  useDashboardHref,
  useSignupHref
} from 'components/hook/use-dashboard-href'
import {
  LOGIN_PATH,
  SIGNUP_PATH,
  dashboardPathname
} from 'helpers/dashboard-url'

export const SignupLink = ({
  cta,
  product,
  redirect,
  requests,
  onClick,
  component: Component = ArrowLink,
  children,
  ...props
}) => {
  const { pathname } = useLocation()
  const href = useSignupHref({ cta, product, redirect, requests })

  const handleClick = event => {
    trackSignupClick({ cta, pathname })
    if (onClick) onClick(event)
  }

  return (
    <Component href={href} onClick={handleClick} {...props}>
      {children}
    </Component>
  )
}

export const DashboardLink = ({
  cta,
  product,
  dashboardPath = LOGIN_PATH,
  onClick,
  component: Component = Link,
  children,
  ...props
}) => {
  const { pathname } = useLocation()
  const href = useDashboardHref({ dashboardPath, cta, product })
  const isSignup = dashboardPathname(dashboardPath) === SIGNUP_PATH

  const handleClick = event => {
    const track = isSignup ? trackSignupClick : trackDashboardClick
    track({ cta, pathname })
    if (onClick) onClick(event)
  }

  return (
    <Component href={href} onClick={handleClick} {...props}>
      {children}
    </Component>
  )
}

export default SignupLink
