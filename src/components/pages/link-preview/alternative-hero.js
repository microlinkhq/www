import React from 'react'
import { layout, theme } from 'theme'
import Flex from 'components/elements/Flex'
import { InteractiveExample } from 'components/pages/embed'
import {
  LINK_PREVIEW_HREF,
  LINK_PREVIEW_LABEL
} from 'components/pages/link-preview/alternative'
import { AlternativeDemoHero } from 'components/patterns/ProductStory/alternative-demo-hero'

export const LinkPreviewAlternativeHero = props => (
  <AlternativeDemoHero
    secondaryHref={LINK_PREVIEW_HREF}
    secondaryLabel={LINK_PREVIEW_LABEL}
    {...props}
  >
    <Flex
      css={theme({
        pt: [4, 4, 5, 5],
        width: '100%',
        maxWidth: layout.large,
        mx: 'auto',
        flexDirection: 'column',
        alignItems: 'center'
      })}
    >
      <InteractiveExample flat hideFooter />
    </Flex>
  </AlternativeDemoHero>
)
