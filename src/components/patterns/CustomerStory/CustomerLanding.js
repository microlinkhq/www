import { theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'

import { StoryCallToAction } from 'components/patterns/CallToAction/story'
import { DashedGridOverlay } from 'components/patterns/DashedGridOverlay'
import Layout from 'components/patterns/Layout'
import { useCaseSignupCta } from 'components/patterns/UseCaseStory/use-cases'

import { ACCENT } from './customers'
import { MoreCustomers } from './MoreCustomers'

export const CustomerLanding = ({
  customer: { slug },
  callToAction,
  thanks,
  children
}) => (
  <Layout css={theme({ position: 'relative' })}>
    <DashedGridOverlay aria-hidden='true' />
    <Box css={theme({ position: 'relative', zIndex: 1 })}>
      {children}
      <StoryCallToAction
        cta={useCaseSignupCta(`customers/${slug}`)}
        {...callToAction}
      />
      <MoreCustomers accent={ACCENT} currentSlug={slug} />
      {thanks}
    </Box>
  </Layout>
)
