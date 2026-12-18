import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { DemoCard } from 'components/patterns/ProductStory/demo-card'

import SAVED_BRAND from './hero/saved-brand.json'

const { brand } = SAVED_BRAND

const EXCERPT = {
  typography: { scale: { h1: brand.typography.scale.h1 } },
  components: { button: { primary: brand.components.button.primary } }
}

const INDENT = 2
const FLAT_ARRAY = /\[\s+([^[\]{}]*?)\s+\]/g

const toCompactJson = value =>
  JSON.stringify(value, null, INDENT).replace(
    FLAT_ARRAY,
    (_, items) => `[${items.replace(/\s+/g, ' ')}]`
  )

const Code = styled(Box)(
  theme({
    m: 0,
    px: 4,
    py: 3,
    bg: 'white',
    fontFamily: 'mono',
    fontSize: 0,
    lineHeight: 2,
    color: 'black80',
    overflowX: 'auto'
  })
)

export const BrandCapabilitiesVisual = () => (
  <DemoCard
    url={`${SAVED_BRAND.url.replace('https://', '')} · brand`}
    maxWidth='480px'
    footer={
      <Text
        as='span'
        css={theme({ fontFamily: 'inherit', fontSize: 'inherit' })}
      >
        typography.scale.h1 · components.button.primary
      </Text>
    }
  >
    <Code as='pre'>{toCompactJson(EXCERPT)}</Code>
  </DemoCard>
)
