import { ProviderGlyph } from 'components/pages/home/hero/providers'
import { VertGlyph } from 'components/pages/home/hero/primitives'
import { colors, theme, transition } from 'theme'
import React from 'react'
import styled from 'styled-components'

import { PRODUCT_EXAMPLES, PROVIDER_EXAMPLES, activeExample } from './examples'

const GLYPH_SIZE = 15
const PILL_HEIGHT = ['44px', '44px', '34px', '34px']
const GROUP_ALIGN = ['center', 'center', 'flex-start', 'flex-start']

const Examples = styled.nav`
  ${theme({ display: 'grid', rowGap: 3, pt: 4 })};
`

const Group = styled.div`
  ${theme({
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: GROUP_ALIGN,
    gap: 2
  })};
`

const Label = styled.span`
  ${theme({
    width: '100%',
    fontSize: 0,
    fontWeight: 'bold',
    color: 'black50'
  })};
`

const Pill = styled.button`
  appearance: none;
  font: inherit;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  @media (prefers-reduced-motion: no-preference) {
    transition: border-color ${transition.short};
  }
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    columnGap: 2,
    minHeight: PILL_HEIGHT,
    px: '12px',
    border: 1,
    borderColor: 'black10',
    borderRadius: '999px',
    bg: 'white',
    color: 'black80',
    fontSize: 0,
    whiteSpace: 'nowrap',
    cursor: 'pointer'
  })};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${theme({ borderColor: 'black30' })};
    }
  }

  &[aria-current='true'] {
    ${theme({ borderColor: 'link', color: 'black', fontWeight: 'bold' })};
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

const Glyph = styled.span`
  ${theme({ display: 'inline-flex', flexShrink: 0, color: 'link' })};
`

const Example = ({ active, onPick, glyph, children }) => (
  <Pill
    type='button'
    aria-current={active}
    onMouseDown={event => event.preventDefault()}
    onClick={onPick}
  >
    <Glyph aria-hidden='true'>{glyph}</Glyph>
    {children}
  </Pill>
)

export const ExampleList = ({ current, onPick }) => {
  const active = activeExample(current)

  return (
    <Examples aria-label='Examples'>
      <Group role='group' aria-labelledby='hero-examples-providers'>
        <Label id='hero-examples-providers'>Try it on</Label>
        {PROVIDER_EXAMPLES.map(provider => (
          <Example
            key={provider.key}
            active={active === provider.key}
            onPick={() => onPick(provider)}
            glyph={<ProviderGlyph icon={provider.icon} size={GLYPH_SIZE} />}
          >
            {provider.label}
          </Example>
        ))}
      </Group>
      <Group role='group' aria-labelledby='hero-examples-products'>
        <Label id='hero-examples-products'>Ask for</Label>
        {PRODUCT_EXAMPLES.map(product => (
          <Example
            key={product.key}
            active={active === product.key}
            onPick={() => onPick(product)}
            glyph={<VertGlyph vertical={product.vertical} size={GLYPH_SIZE} />}
          >
            {product.label}
          </Example>
        ))}
      </Group>
    </Examples>
  )
}
