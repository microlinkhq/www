import React from 'react'
import { theme } from 'theme'

import Flex from 'components/elements/Flex'
import ArrowLink from 'components/patterns/ArrowLink'
import { SignupButton } from 'components/patterns/SignupButton'

export const AlternativeHeroActions = ({
  cta,
  ctaLabel = 'Get your free API key',
  secondaryHref,
  secondaryLabel,
  justifyContent = 'center',
  onClick
}) => (
  <Flex
    css={theme({
      pt: [3, 3, 4, 4],
      width: '100%',
      columnGap: [3, 3, 4, 4],
      rowGap: 3,
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent
    })}
  >
    <SignupButton cta={cta} onClick={onClick}>
      {ctaLabel}
    </SignupButton>
    {secondaryHref && (
      <ArrowLink
        href={secondaryHref}
        css={theme({ fontSize: [1, 1, 2, 2], whiteSpace: 'nowrap' })}
      >
        {secondaryLabel}
      </ArrowLink>
    )}
  </Flex>
)
