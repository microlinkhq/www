import React from 'react'

import Container from 'components/elements/Container'
import Heading from 'components/elements/Heading'
import Caption from 'components/patterns/Caption/Caption'
import { layout, theme } from 'theme'

const Hero = () => {
  return (
    <Container
      as='section'
      css={theme({
        alignItems: 'center',
        textAlign: 'center',
        maxWidth: '100%',
        pt: [2, 2, 3, 3],
        px: [3, 3, 4, 4]
      })}
    >
      <Heading css={theme({ maxWidth: layout.large })}>
        Simple to start. Ready to scale.
      </Heading>

      <Caption
        forwardedAs='div'
        css={theme({
          pt: [3, 3, 4, 4],
          maxWidth: [layout.small, layout.small, layout.normal, layout.normal]
        })}
      >
        Start free. No seats, no minimums, no surprises.
      </Caption>
    </Container>
  )
}

export default Hero
