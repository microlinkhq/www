import React from 'react'
import { theme } from 'theme'
import Flex from 'components/elements/Flex'
import { AlternativeHeroActions } from 'components/patterns/ProductStory/alternative-hero-actions'
import { CENTERED_TO_START } from 'components/patterns/ProductStory/shared'
import { DemoBox } from './DemoBox'
import { HeroCopy } from './HeroCopy'
import { HeroFrame } from './HeroFrame'

const BrowserHeroIntro = ({
  title,
  description,
  cta,
  ctaLabel = 'Get your free API key',
  secondaryHref,
  secondaryLabel = 'Read the docs'
}) => (
  <HeroCopy title={title} description={description}>
    <Flex css={theme({ px: [4, 4, 4, 0], width: '100%' })}>
      <AlternativeHeroActions
        cta={cta}
        ctaLabel={ctaLabel}
        secondaryHref={secondaryHref}
        secondaryLabel={secondaryLabel}
        justifyContent={CENTERED_TO_START}
      />
    </Flex>
  </HeroCopy>
)

export const BrowserHero = ({ intro, children }) => (
  <HeroFrame intro={<BrowserHeroIntro {...intro} />}>
    <DemoBox>{children}</DemoBox>
  </HeroFrame>
)
