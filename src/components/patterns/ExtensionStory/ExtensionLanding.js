import { theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import { StoryCallToAction } from 'components/patterns/CallToAction/story'
import { DashedGridOverlay } from 'components/patterns/DashedGridOverlay'
import Layout from 'components/patterns/Layout'

import { trackEvent } from 'helpers/gtag'

export const ExtensionLanding = ({
  extension: { apiHref, category, eventName, storeUrl },
  callToAction,
  children
}) => (
  <Layout css={theme({ position: 'relative' })}>
    <DashedGridOverlay aria-hidden='true' />
    <Box css={theme({ position: 'relative', zIndex: 1 })}>
      {children}
      <StoryCallToAction
        {...callToAction}
        facts={[]}
        action={{
          href: storeUrl,
          label: 'Add to Chrome',
          external: true,
          onClick: () => trackEvent(eventName)
        }}
        href={apiHref}
        label={`Explore the ${category}`}
      />
    </Box>
  </Layout>
)
