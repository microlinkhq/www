import { trackEvent } from 'helpers/gtag'

export const trackSetupPromptCopy = () =>
  trackEvent('integrations setup prompt', { client: 'any', action: 'copy' })
