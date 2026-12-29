import { ProviderGlyph } from 'components/pages/home/hero/providers'
import { VertGlyph } from 'components/pages/home/hero/primitives'
import { colors, theme, transition } from 'theme'
import React, { useEffect, useRef } from 'react'
import styled from 'styled-components'

import { PRODUCT_EXAMPLES, PROVIDER_EXAMPLES, activeExample } from './examples'

const GLYPH_SIZE = 15
const PILL_HEIGHT = ['44px', '44px', '34px', '34px']

const Examples = styled.nav`
  ${theme({
    display: 'grid',
    rowGap: 3,
    pt: 4,
    minWidth: 0,
    textAlign: 'left'
  })};
`

const Group = styled.div`
  ${theme({ display: 'grid', rowGap: 2, minWidth: 0 })};
`

const Label = styled.span`
  ${theme({ fontSize: 0, fontWeight: 'bold', color: 'black50' })};
`

const Row = styled.div`
  scrollbar-width: none;
  overscroll-behavior-x: contain;
  ${theme({
    position: 'relative',
    display: 'flex',
    flexWrap: ['nowrap', 'nowrap', 'wrap', 'wrap'],
    gap: 2,
    minWidth: 0,
    overflowX: ['auto', 'auto', 'visible', 'visible']
  })};

  &::-webkit-scrollbar {
    display: none;
  }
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
    flexShrink: 0,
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

const centerInRow = pill => {
  const row = pill.parentElement
  if (!row || row.scrollWidth <= row.clientWidth) return
  row.scrollLeft = pill.offsetLeft - (row.clientWidth - pill.offsetWidth) / 2
}

const ExampleGroup = ({ id, label, examples, active, onPick, glyphOf }) => (
  <Group role='group' aria-labelledby={id}>
    <Label id={id}>{label}</Label>
    <Row>
      {examples.map(example => (
        <Example
          key={example.key}
          active={active === example.key}
          onPick={() => onPick(example)}
          glyph={glyphOf(example)}
        >
          {example.label}
        </Example>
      ))}
    </Row>
  </Group>
)

const providerGlyph = ({ icon }) => (
  <ProviderGlyph icon={icon} size={GLYPH_SIZE} />
)

const productGlyph = ({ vertical }) => (
  <VertGlyph vertical={vertical} size={GLYPH_SIZE} />
)

export const ExampleList = ({ current, selected = null, onPick }) => {
  const active = activeExample(current, selected)
  const listRef = useRef(null)

  useEffect(() => {
    const pill = listRef.current?.querySelector('[aria-current="true"]')
    if (pill) centerInRow(pill)
  }, [active])

  return (
    <Examples ref={listRef} aria-label='Examples'>
      <ExampleGroup
        id='hero-examples-providers'
        label='Try it on'
        examples={PROVIDER_EXAMPLES}
        active={active}
        onPick={onPick}
        glyphOf={providerGlyph}
      />
      <ExampleGroup
        id='hero-examples-products'
        label='Ask for'
        examples={PRODUCT_EXAMPLES}
        active={active}
        onPick={onPick}
        glyphOf={productGlyph}
      />
    </Examples>
  )
}
