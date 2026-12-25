import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'
import { Avatar } from 'components/patterns/CustomerStory/CustomerCard'
import { getCustomer } from 'components/patterns/CustomerStory/customers'
import {
  layout,
  theme,
  transition,
  shadows,
  SECTION_VERTICAL_SPACING
} from 'theme'

const TESTIMONIALS = ['mymahi', 'r-advertising', 'techtailors'].map(getCustomer)

const AVATAR_SIZE = 40

const TestimonialCard = styled(Flex)`
  ${theme({
    flexDirection: 'column',
    flex: ['1 1 100%', '1 1 100%', '1 1 0', '1 1 0'],
    minWidth: 0,
    bg: 'white',
    borderRadius: 3,
    p: [3, 3, 4, 4],
    border: 1,
    borderColor: 'black10',
    position: 'relative'
  })}
  box-shadow: ${shadows[1]};
  transition: box-shadow ${transition.short};

  @media (prefers-reduced-motion: no-preference) {
    @media (hover: hover) and (pointer: fine) {
      transition: box-shadow ${transition.short}, transform ${transition.short};

      &:hover {
        box-shadow: ${shadows[3]};
        transform: translateY(-1px);
      }
    }
  }
`

const QuoteGlyph = styled(Text)`
  ${theme({
    fontSize: ['54px', '54px', '64px', '64px'],
    color: 'secondary',
    fontWeight: 'bold',
    lineHeight: 0
  })}
  position: absolute;
  top: 12px;
  left: 16px;
  user-select: none;
  pointer-events: none;
`

const Testimonial = ({ quote, author, role, name, avatar }) => (
  <TestimonialCard as='figure' css={{ margin: 0 }}>
    <QuoteGlyph aria-hidden='true' as='span'>
      &ldquo;
    </QuoteGlyph>
    <Text
      as='blockquote'
      css={theme({
        m: 0,
        pt: [4, 4, 5, 5],
        fontSize: [1, 2, 2, 2],
        lineHeight: 2,
        color: 'black',
        flex: 1
      })}
    >
      {quote}
    </Text>
    <Flex
      as='figcaption'
      css={theme({ pt: [3, 3, 4, 4], gap: 2, alignItems: 'center' })}
    >
      <Avatar
        src={avatar}
        alt=''
        width={AVATAR_SIZE}
        height={AVATAR_SIZE}
        loading='lazy'
        decoding='async'
      />
      <Box>
        <Text
          css={theme({
            fontSize: [1, 1, '15px', '15px'],
            fontWeight: 'bold',
            color: 'black'
          })}
        >
          {author}
        </Text>
        <Text css={theme({ fontSize: 0, color: 'black60' })}>
          {role} · {name}
        </Text>
      </Box>
    </Flex>
  </TestimonialCard>
)

const Testimonials = () => (
  <Container
    as='section'
    id='testimonials'
    css={theme({
      bg: 'white',
      maxWidth: '100%',
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 4, 4],
      alignItems: 'center'
    })}
  >
    <Box
      css={theme({
        textAlign: 'center',
        maxWidth: layout.normal,
        pb: [4, 4, 5, 5]
      })}
    >
      <Subhead>
        Loved by teams in{' '}
        <span css={theme({ color: 'secondary' })}>production</span>.
      </Subhead>
      <Caption forwardedAs='div' css={theme({ pt: [3, 3, 4, 4] })}>
        Engineers, founders and platform teams pick Microlink because it just
        works.
      </Caption>
    </Box>
    <Flex
      css={theme({
        width: '100%',
        maxWidth: layout.large,
        flexDirection: ['column', 'column', 'row', 'row'],
        alignItems: 'stretch',
        gap: 3
      })}
    >
      {TESTIMONIALS.map(t => (
        <Testimonial key={t.slug} {...t} />
      ))}
    </Flex>
  </Container>
)

export default Testimonials
