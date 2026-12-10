import React from 'react'

import Meta from 'components/elements/Meta/Meta'

import {
  VerticalHub,
  getVertical,
  verticalStructured
} from 'components/patterns/UseCaseStory'

import { SocialMediaCoverage } from 'components/pages/use-cases/social-media/hub'

const VERTICAL = getVertical('social-media')

const SocialMediaUseCasesPage = () => (
  <VerticalHub vertical={VERTICAL}>
    <SocialMediaCoverage />
  </VerticalHub>
)

export const Head = () => (
  <Meta
    title={VERTICAL.hub.title}
    description={VERTICAL.hub.description}
    schemaType='WebPage'
    structured={verticalStructured(VERTICAL)}
  />
)

export default SocialMediaUseCasesPage
