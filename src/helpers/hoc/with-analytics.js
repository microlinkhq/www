import { trackClick } from 'helpers/track-click'
import { createElement, forwardRef } from 'react'
import { noop } from 'helpers/noop'

const createOnClick = ({ onClick = noop, name, location }) => {
  if (!(name && location)) return onClick

  return event => {
    trackClick(name, location)
    onClick(event)
    return false
  }
}

export const withAnalytics = Component => {
  const AnalyticsWrapper = forwardRef(
    (
      { 'data-event-name': name, 'data-event-location': location, ...props },
      ref
    ) =>
      createElement(Component, {
        ...props,
        ref,
        onClick: createOnClick({ name, location, ...props })
      })
  )

  AnalyticsWrapper.displayName = `withAnalytics(${
    Component.displayName || Component.name || 'Component'
  })`

  return AnalyticsWrapper
}
