import React from 'react'

import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { DEFAULT_PLAN } from 'helpers/pro-plans'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { theme } from 'theme'

const PRICE_DECIMALS = 4

export const PAID_REQUEST_PRICE = `$${(
  DEFAULT_PLAN.monthlyPrice.USD / DEFAULT_PLAN.reqsPerMonthTotal
).toFixed(PRICE_DECIMALS)}`

export const FreePrice = ({ id }) => (
  <Flex
    as='span'
    id={id}
    css={theme({
      flexDirection: 'column',
      alignItems: 'flex-end',
      flexShrink: 0,
      fontVariantNumeric: 'tabular-nums'
    })}
  >
    <Text as='span' css={theme({ fontSize: 0, lineHeight: 1 })}>
      <span css={visuallyHiddenCss}>{DEFAULT_PLAN.name} price </span>
      <Text
        as='s'
        css={theme({ fontSize: 'inherit', lineHeight: 1, color: 'black60' })}
      >
        {PAID_REQUEST_PRICE}
      </Text>
    </Text>
    <Text
      as='span'
      css={theme({ fontWeight: 'bold', lineHeight: 1, color: 'green9' })}
    >
      <span css={visuallyHiddenCss}>, free key price </span>
      $0.00
    </Text>
  </Flex>
)
