import { useEffect, useState } from 'react'
import { useLocation } from '@gatsbyjs/reach-router'

import {
  getAdClick,
  getAttribution,
  onAttributionChange
} from 'helpers/attribution'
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
  const [visit, setVisit] = useState()

  useEffect(() => {
    const readVisit = () =>
      setVisit({
        attribution: getAttribution(),
        adClick: getAdClick(),
        search: window.location.search
      })
    readVisit()
    return onAttributionChange(readVisit)
  }, [pathname])

  return dashboardUrl(dashboardPath, {
    cta,
    product,
    redirect,
    requests,
    pathname,
    signupPage: visit && pathname,
    ...visit
  })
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
