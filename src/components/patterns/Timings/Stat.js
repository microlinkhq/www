import React from 'react'
import { theme } from 'theme'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'

const LARGE_LABEL_FONT_SIZE = [0, 2, 2, 2]

const SIZES = {
  small: {
    valueFontSize: ['20px', '26px', '32px', '32px'],
    unitMargin: 1,
    labelPadding: 1,
    labelFontSize: ['12px', 1, 1, 1]
  },
  medium: {
    valueFontSize: ['28px', '34px', '42px', '42px'],
    unitMargin: 1,
    labelPadding: 2,
    labelFontSize: LARGE_LABEL_FONT_SIZE
  },
  large: {
    valueFontSize: [3, 4, 4, 4],
    unitMargin: 2,
    labelPadding: 2,
    labelFontSize: LARGE_LABEL_FONT_SIZE
  }
}

export const Stat = ({ value, unit, label, size = 'small', px }) => {
  const { valueFontSize, unitMargin, labelPadding, labelFontSize } = SIZES[size]

  return (
    <Flex
      css={theme({
        px,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column'
      })}
    >
      <Subhead
        forwardedAs='div'
        css={theme({
          fontSize: valueFontSize,
          color: 'white',
          fontWeight: 'bold'
        })}
      >
        {value}
        {unit && (
          <Caption
            forwardedAs='div'
            css={theme({
              ml: unitMargin,
              color: 'white',
              display: 'inline',
              fontWeight: 'bold'
            })}
          >
            {unit}
          </Caption>
        )}
      </Subhead>
      <Caption
        forwardedAs='div'
        css={theme({ color: 'white60', pt: labelPadding })}
      >
        {[label].flat().map(line => (
          <Caps
            key={line}
            css={theme({ fontWeight: 'bold', fontSize: labelFontSize })}
          >
            {line}
          </Caps>
        ))}
      </Caption>
    </Flex>
  )
}
