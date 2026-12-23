import {
  SECTION_VERTICAL_SPACING,
  borders,
  breakpoints,
  colors,
  layout,
  radii,
  shadows,
  theme,
  transition
} from 'theme'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'

import { customerPath, getCustomer } from './customers'

const Card = styled('a')`
  ${theme({
    bg: 'white',
    border: 1,
    borderColor: 'black10',
    borderRadius: 3,
    p: [3, 3, 4, 4],
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    textDecoration: 'none',
    color: 'inherit'
  })}
  box-shadow: ${shadows[1]};
  transition: border-color ${transition.short};

  @media (prefers-reduced-motion: no-preference) {
    @media (hover: hover) and (pointer: fine) {
      transition: transform ${transition.short},
        border-color ${transition.short};

      &:hover {
        transform: translateY(-1px);
        border-color: ${colors.black20};
      }
    }
  }

  &:focus-visible {
    outline: ${borders[2]} ${colors.link};
    outline-offset: ${radii[1]};
  }
`

const MAX_WIDTH_BY_COLUMNS = { 2: layout.normal, 3: layout.large }

const Grid = styled(Box)`
  display: grid;
  grid-template-columns: 1fr;
  ${({ $columns }) =>
    theme({
      gap: [3, 3, 4, 4],
      width: '100%',
      maxWidth: MAX_WIDTH_BY_COLUMNS[$columns]
    })}

  @media (min-width: ${breakpoints[1]}) {
    grid-template-columns: repeat(${({ $columns }) => $columns}, 1fr);
  }
`

const Logo = styled('img')`
  ${theme({
    display: 'block',
    width: '40px',
    height: '40px',
    borderRadius: 2
  })}
  object-fit: cover;
`

export const CustomerStories = ({ slugs, accent, eventLocation, children }) => (
  <Container
    id='customer-stories'
    as='section'
    css={theme({
      alignItems: 'center',
      maxWidth: layout.large,
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Subhead css={theme({ textAlign: 'center', px: [4, 4, 4, 0] })}>
      Already shipping in{' '}
      <span css={theme({ color: accent })}>real products</span>
    </Subhead>
    <Caption
      css={theme({
        pt: [2, 2, 3, 3],
        px: [4, 4, 4, 0],
        maxWidth: layout.normal,
        textAlign: 'center'
      })}
    >
      {children}
    </Caption>
    <Grid
      $columns={slugs.length}
      css={theme({ pt: [3, 3, 4, 4], px: [3, 4, 0, 0] })}
    >
      {slugs.map(getCustomer).map(({ slug, name, blurb, icon }) => (
        <Card
          key={slug}
          href={customerPath(slug)}
          data-event-location={eventLocation}
          data-event-name={`Customer Story ${name}`}
        >
          <Flex css={theme({ alignItems: 'center', gap: 2 })}>
            <Logo
              src={icon}
              alt=''
              width='40'
              height='40'
              loading='lazy'
              decoding='async'
            />
            <Text
              css={theme({
                color: 'black',
                fontSize: 2,
                fontWeight: 'bold',
                lineHeight: 1
              })}
            >
              {name}
            </Text>
          </Flex>
          <Text css={theme({ color: 'black70', fontSize: 1, lineHeight: 2 })}>
            {blurb}
          </Text>
          <Text
            css={theme({
              mt: 'auto',
              fontSize: [0, 1, 1, 1],
              fontWeight: 'bold',
              color: accent
            })}
          >
            Read story →
          </Text>
        </Card>
      ))}
    </Grid>
  </Container>
)
