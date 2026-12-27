import { navigate } from 'gatsby'

const IN_PLACE = { state: { isInPlace: true } }

export const navigateInPlace = query => {
  const search = new URLSearchParams(query).toString()
  return navigate(
    `${window.location.pathname}${search && `?${search}`}`,
    IN_PLACE
  )
}

export const shouldUpdateScroll = ({
  prevRouterProps,
  routerProps: { location }
}) =>
  !location.state?.isInPlace ||
  prevRouterProps?.location.pathname !== location.pathname
