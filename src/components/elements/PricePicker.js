import Box from './Box'
import Flex from './Flex'
import Text from './Text'
import React from 'react'
import styled, { css } from 'styled-components'
import { colors, gradient, gradientStops, theme, transition } from 'theme'

const TRACK_HEIGHT = '6px'
const THUMB_RADIUS = 10
const THUMB_SIZE = `${THUMB_RADIUS * 2}px`
const THUMB_INSET = `${THUMB_RADIUS}px`
const HIT_AREA_HEIGHT = '44px'
const TICK_ROW_HEIGHT = '20px'

const SliderTrack = styled(Box)`
  ${theme({
    position: 'relative',
    mx: THUMB_INSET,
    height: TRACK_HEIGHT,
    borderRadius: '999px',
    background: 'black10',
    '@media (forced-colors: active)': {
      border: '1px solid CanvasText'
    }
  })}
`

const SliderFill = styled(Box)`
  ${theme({
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    borderRadius: '999px',
    pointerEvents: 'none'
  })}
  background: ${gradient};
  transform-origin: left center;
  transition: transform ${transition.short};
`

const sliderThumb = css`
  ${theme({
    boxSizing: 'border-box',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: '50%',
    background: 'white',
    boxShadow: 1
  })}
  border: 2px solid ${gradientStops[1][1]};
  transition: box-shadow ${transition.short};
`

const thumbHover = css`
  ${theme({ boxShadow: 2 })}
`

const thumbFocusRing = css`
  outline: 2px solid ${colors.link};
  outline-offset: 2px;
`

const SliderInput = styled('input')`
  ${theme({
    position: 'absolute',
    top: '50%',
    left: 0,
    width: '100%',
    height: HIT_AREA_HEIGHT,
    m: 0,
    background: 'transparent',
    cursor: 'pointer',
    zIndex: 1,
    touchAction: 'manipulation'
  })}
  transform: translateY(-50%);
  appearance: none;
  -webkit-appearance: none;
  outline: none;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    ${sliderThumb}
  }

  &::-moz-range-thumb {
    ${sliderThumb}
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover::-webkit-slider-thumb {
      ${thumbHover}
    }

    &:hover::-moz-range-thumb {
      ${thumbHover}
    }
  }

  &:focus-visible::-webkit-slider-thumb {
    ${thumbFocusRing}
  }

  &:focus-visible::-moz-range-thumb {
    ${thumbFocusRing}
  }

  &::-moz-range-track {
    background: transparent;
    border: 0;
  }
`

const TickLabel = styled(Text)`
  ${theme({
    position: 'absolute',
    fontSize: 0,
    color: 'black60',
    fontVariantNumeric: 'tabular-nums',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    '&[data-active="true"]': {
      color: 'black',
      fontWeight: 'bold'
    }
  })}
  transform: translateX(-50%);
  transition: color ${transition.short};
`

const TickRow = styled(Box)`
  ${theme({
    position: 'relative',
    height: TICK_ROW_HEIGHT,
    mt: 1,
    mx: THUMB_INSET
  })}
`

const tickPosition = (index, lastIndex) => ({
  left: `${(index / lastIndex) * 100}%`
})

const PricePicker = ({ plans, value, onChange }) => {
  const lastIndex = plans.length - 1
  const index = plans.indexOf(value)

  return (
    <Box>
      <Flex
        css={theme({
          alignItems: 'baseline',
          pb: 3
        })}
      >
        <Text
          as='span'
          css={theme({
            fontSize: ['20px', '20px', '24px', '24px'],
            fontWeight: 'bold',
            color: 'black',
            fontVariantNumeric: 'tabular-nums'
          })}
        >
          {value.reqsPerMonth}
        </Text>{' '}
        <Text
          as='span'
          css={theme({ fontSize: [0, 0, 1, 1], color: 'black70', pl: 1 })}
        >
          requests / month
        </Text>
      </Flex>

      <Box css={theme({ px: [2, 2, 3, 3] })}>
        <Box css={theme({ position: 'relative', py: 2 })}>
          <SliderTrack>
            <SliderFill style={{ transform: `scaleX(${index / lastIndex})` }} />
          </SliderTrack>
          <SliderInput
            type='range'
            min={0}
            max={lastIndex}
            step={1}
            value={index}
            onChange={event => onChange(plans[Number(event.target.value)])}
            aria-label='Requests per month'
            aria-valuetext={`${value.reqsPerMonth}, ${value.name} plan`}
          />
        </Box>

        <TickRow aria-hidden='true'>
          {plans.map((tick, tickIndex) => (
            <TickLabel
              key={tick.id}
              as='span'
              data-active={tickIndex === index}
              style={tickPosition(tickIndex, lastIndex)}
            >
              {tick.reqsPerMonthPretty}
            </TickLabel>
          ))}
        </TickRow>
      </Box>
    </Box>
  )
}

export default PricePicker
