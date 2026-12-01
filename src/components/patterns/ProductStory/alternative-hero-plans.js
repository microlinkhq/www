import { colors, gradient, theme } from 'theme'
import React from 'react'
import styled from 'styled-components'
import { Check as CheckIcon, Minus as MinusIcon } from 'lucide-react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import LucideIcon from 'components/icons/Lucide'

import { isMissing } from './price-comparison'

const PlanCard = styled(Flex)`
  ${theme({
    flexDirection: 'column',
    p: [3, 4, 4, 4],
    borderRadius: 3,
    border: 1,
    borderColor: 'black10',
    flex: 1,
    minWidth: 0
  })}

  &[data-featured='true'] {
    ${theme({ boxShadow: 2 })}
    border: 2px solid transparent;
    background: linear-gradient(${colors.white}, ${colors.white}) padding-box,
      ${gradient} border-box;
  }
`

const PriceAmount = styled(Text)`
  ${theme({
    fontSize: [4, 5, 5, 5],
    fontWeight: 'bold',
    lineHeight: 0
  })}
  font-variant-numeric: tabular-nums;
`

const PlanBadge = styled(Text).attrs({ as: 'span' })`
  ${theme({
    alignSelf: 'flex-start',
    mb: 3,
    px: 2,
    borderRadius: 5,
    fontSize: 0,
    fontWeight: 'bold',
    lineHeight: 2,
    bg: 'black05',
    color: 'black'
  })}
`

const PlanFacts = styled(Box).attrs({ as: 'ul' })`
  ${theme({ m: 0, pt: 3, pl: 0, listStyle: 'none' })}
`

const PlanFact = ({ absent, children }) => (
  <Flex as='li' css={theme({ alignItems: 'flex-start', gap: 2, pb: 2 })}>
    <LucideIcon
      aria-hidden='true'
      icon={absent ? MinusIcon : CheckIcon}
      size='16px'
      css={theme({
        flexShrink: 0,
        mt: '6px',
        color: 'black'
      })}
    />
    <Text
      as='span'
      css={theme({
        fontSize: 1,
        lineHeight: 2,
        color: 'black',
        textWrap: 'pretty'
      })}
    >
      {children}
    </Text>
  </Flex>
)

const PlanFootnote = ({ children }) => (
  <Text
    css={theme({
      mt: 'auto',
      pt: 2,
      fontSize: 1,
      color: 'black',
      lineHeight: 2
    })}
  >
    {children}
  </Text>
)

const Plan = ({ featured, name, amount, unit, facts, footnote }) => (
  <PlanCard
    data-featured={featured}
    css={theme(featured ? {} : { bg: 'white' })}
  >
    <PlanBadge>{name}</PlanBadge>
    <PriceAmount>
      {amount}
      <Text
        as='span'
        css={theme({
          fontSize: 2,
          color: 'black',
          fontWeight: 'normal'
        })}
      >
        {`\u00a0${unit}`}
      </Text>
    </PriceAmount>
    <PlanFacts>
      {facts.map(fact => {
        const absent = isMissing(fact)
        const text = absent ? fact.text : fact
        return (
          <PlanFact key={text} absent={absent}>
            {text}
          </PlanFact>
        )
      })}
    </PlanFacts>
    <PlanFootnote>{footnote}</PlanFootnote>
  </PlanCard>
)

export const AlternativeHeroPlans = ({ microlink, competitor }) => (
  <Flex
    css={theme({
      width: '100%',
      maxWidth: '960px',
      pt: [4, 4, 5, 5],
      gap: [3, 3, 4, 4],
      flexDirection: ['column', 'column', 'row', 'row'],
      alignItems: 'stretch'
    })}
  >
    <Plan featured name='Microlink' amount={1} unit='request' {...microlink} />
    <Plan unit='credits' {...competitor} />
  </Flex>
)
