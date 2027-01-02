import { trackEvent } from 'helpers/gtag'

const CLICK_EVENT = 'ui click'

export const trackClick = (name, location) =>
  trackEvent(CLICK_EVENT, { name, location })
