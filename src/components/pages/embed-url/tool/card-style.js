import { colors, theme, transition } from 'theme'
import React from 'react'
import styled from 'styled-components'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { CARD_VARIANTS } from 'helpers/link-card'

const VariantLabel = styled(Flex).attrs({ as: 'span' })`
  ${theme({ flexDirection: 'column', alignItems: 'center', gap: 2 })}
`

const VariantThumb = styled(Box).withConfig({
  shouldForwardProp: prop => prop !== '$active'
})`
  width: 64px;
  height: 40px;
  border-radius: 4px;
  border: 1px solid ${({ $active }) => ($active ? colors.link : colors.black10)};
  background: white;
  overflow: hidden;
  display: flex;
  flex-shrink: 0;
  box-shadow: ${({ $active }) =>
    $active ? `0 0 0 1px ${colors.link}` : 'none'};
  transition: border-color ${transition.short}, box-shadow ${transition.short};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

const ThumbImage = styled(Box)`
  background: linear-gradient(135deg, ${colors.black20}, ${colors.black05});
  flex-shrink: 0;
`

const ThumbBar = styled(Box)`
  background: ${colors.black10};
  border-radius: 1px;
  height: 3px;
`

const ThumbSlot = styled(Box)`
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`

const VariantPreview = ({ id, active }) => {
  if (id === 'large') {
    return (
      <ThumbSlot>
        <VariantThumb
          $active={active}
          css={{ height: 40, flexDirection: 'column' }}
        >
          <ThumbImage css={{ height: 18, width: '100%' }} />
          <Box
            css={{
              flex: 1,
              padding: '3px 4px',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              justifyContent: 'center'
            }}
          >
            <ThumbBar css={{ width: '80%' }} />
            <ThumbBar css={{ width: '55%' }} />
          </Box>
        </VariantThumb>
      </ThumbSlot>
    )
  }
  if (id === 'wide') {
    return (
      <ThumbSlot>
        <VariantThumb
          $active={active}
          css={{ height: 26, flexDirection: 'row' }}
        >
          <ThumbImage css={{ width: 20, height: '100%' }} />
          <Box
            css={{
              flex: 1,
              padding: '4px 5px',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              justifyContent: 'center'
            }}
          >
            <ThumbBar css={{ width: '85%' }} />
            <ThumbBar css={{ width: '60%' }} />
          </Box>
        </VariantThumb>
      </ThumbSlot>
    )
  }
  return (
    <ThumbSlot>
      <VariantThumb
        $active={active}
        css={{
          height: 22,
          flexDirection: 'row',
          alignItems: 'center',
          padding: '3px 4px',
          gap: 5
        }}
      >
        <Box
          css={{
            width: 12,
            height: 12,
            borderRadius: 3,
            background: colors.black10,
            flexShrink: 0
          }}
        />
        <Box
          css={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            justifyContent: 'center'
          }}
        >
          <ThumbBar css={{ width: '90%' }} />
          <ThumbBar css={{ width: '60%' }} />
        </Box>
      </VariantThumb>
    </ThumbSlot>
  )
}

export const CARD_STYLE_SCROLLABLE = true

export const cardVariantOptions = activeVariant =>
  CARD_VARIANTS.map(({ id, label }) => ({
    value: id,
    label: (
      <VariantLabel>
        <VariantPreview id={id} active={id === activeVariant} />
        {label}
      </VariantLabel>
    )
  }))

export const CardStyleControl = ({ variant, onChange }) => (
  <SegmentedControl
    name='Card style'
    options={cardVariantOptions(variant)}
    value={variant}
    onChange={onChange}
    scrollable={CARD_STYLE_SCROLLABLE}
  />
)
