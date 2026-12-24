import { useEffect, useState } from 'react'
import { useLocation } from '@gatsbyjs/reach-router'

import { getAttribution, onAttributionChange } from 'helpers/attribution'
import { SIGNUP_PATH, dashboardUrl, eventLocation } from 'helpers/dashboard-url'
import { trackEvent } from 'helpers/gtag'

export const useDashboardHref = ({
  dashboardPath = SIGNUP_PATH,
  cta,
  product,
  redirect,
  requests
} = {}) => {
  const { pathname } = useLocation()
  const [href, setHref] = useState(() =>
    dashboardUrl(dashboardPath, { cta, product, redirect, requests, pathname })
  )

  useEffect(() => {
    const updateHref = () =>
      setHref(
        dashboardUrl(dashboardPath, {
          cta,
          product,
          redirect,
          requests,
          pathname,
          signupPage: pathname,
          attribution: getAttribution(),
          search: window.location.search
        })
      )
    updateHref()
    return onAttributionChange(updateHref)
  }, [dashboardPath, cta, product, redirect, requests, pathname])

  return href
}

export const useSignupHref = options =>
  useDashboardHref({ ...options, dashboardPath: SIGNUP_PATH })

export const trackSignupClick = ({ cta, pathname }) =>
  trackEvent('signup_click', {
    location: eventLocation(pathname),
    cta,
    transport_type: 'beacon'
  })

export const trackDashboardClick = ({ cta, pathname }) =>
  trackEvent('dashboard_click', {
    location: eventLocation(pathname),
    cta,
    transport_type: 'beacon'
  })
