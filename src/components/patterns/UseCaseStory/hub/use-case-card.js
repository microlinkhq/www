import { colors, theme, shadows, transition } from 'theme'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'
import { withBrandLogos } from 'components/patterns/BrandName'

import { accentOf, pathToUseCase } from '../use-cases'

export { CardGrid } from 'components/patterns/CustomerStory/primitives'

const FALLBACK_CTA = 'View use case'
const CARD_ROWS = 3

const Arrow = styled('span')`
  display: inline-block;

  @media (prefers-reduced-motion: no-preference) {
    transition: transform ${transition.short};
  }
`

const Card = styled(Box).withConfig({
  shouldForwardProp: prop => prop !== '$accent'
})`
  display: grid;
  grid-row: span ${CARD_ROWS};
  grid-template-rows: subgrid;
  row-gap: 0;
  overflow: hidden;
  box-shadow: ${shadows[1]};
  transition: border-color ${transition.medium}, box-shadow ${transition.medium};

  ${theme({
    position: 'relative',
    bg: 'white',
    border: 1,
    borderColor: 'black10',
    borderRadius: 3,
    minWidth: 0
  })}

  @supports not (grid-template-rows: subgrid) {
    grid-template-rows: auto 1fr auto;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      border-color: color-mix(
        in srgb,
        ${({ $accent }) => colors[$accent]} 55%,
        transparent
      );
      box-shadow: ${shadows[3]};
    }

    @media (prefers-reduced-motion: no-preference) {
      transition: border-color ${transition.medium},
        box-shadow ${transition.medium}, transform ${transition.medium};

      &:hover {
        transform: translateY(-2px);
      }

      &:hover ${Arrow} {
        transform: translateX(3px);
      }
    }
  }
`

const Band = styled(Box)`
  ${theme({
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    px: [3, 3, 4, 4],
    pt: 4
  })}
`

const AccentMark = styled(Box).withConfig({
  shouldForwardProp: prop => prop !== '$accent'
})`
  ${({ $accent }) =>
    theme({
      width: '24px',
      height: '3px',
      borderRadius: 2,
      bg: $accent
    })}
`

const CardLink = styled(Link)`
  ${theme({ fontWeight: 'bold', fontSize: [0, 1, 1, 1] })}

  a::after {
    content: '';
    ${theme({ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 })}
  }
`

const KeepTogether = styled('span')`
  white-space: nowrap;
`

const splitLastWord = label => {
  const index = label.lastIndexOf(' ')
  return index === -1
    ? ['', label]
    : [label.slice(0, index + 1), label.slice(index + 1)]
}

export const UseCaseCard = ({
  entry,
  href = pathToUseCase(entry.slug),
  accent = accentOf(entry)
}) => {
  const [lead, lastWord] = splitLastWord(entry.cta || FALLBACK_CTA)

  return (
    <Card $accent={accent}>
      <Band>
        <AccentMark $accent={accent} aria-hidden='true' />
        <Text
          as='h3'
          css={theme({
            m: 0,
            color: 'black',
            fontSize: 2,
            fontWeight: 'bold',
            lineHeight: 1,
            minWidth: 0
          })}
        >
          {withBrandLogos(entry.name)}
        </Text>
      </Band>
      <Text
        css={theme({
          color: 'black70',
          fontSize: 1,
          lineHeight: 2,
          px: [3, 3, 4, 4],
          pt: 4
        })}
      >
        {withBrandLogos(entry.blurb)}
      </Text>
      <Box css={theme({ px: [3, 3, 4, 4], pt: 3, pb: [3, 3, 4, 4] })}>
        <CardLink href={href} css={theme({ color: 'link' })}>
          {withBrandLogos(lead)}
          <KeepTogether>
            {withBrandLogos(lastWord)}&nbsp;<Arrow aria-hidden='true'>→</Arrow>
          </KeepTogether>
        </CardLink>
      </Box>
    </Card>
  )
}
