import { colors, theme } from 'theme'
import React, { useCallback, useState } from 'react'
import styled from 'styled-components'
import {
  ReactCompareSlider,
  ReactCompareSliderImage
} from 'react-compare-slider'

const CompareSliderBlock = styled('span')`
  display: block;
  ${theme({
    mt: 3,
    mb: 3,
    mx: 'auto',
    width: ['100%', '100%', '80%', '80%'],
    borderRadius: 3,
    overflow: 'hidden',
    border: 1,
    borderColor: 'black10',
    lineHeight: 0
  })}
`

const CompareSliderFooter = styled('span')`
  display: flex;
  ${theme({
    justifyContent: 'space-between',
    px: 3,
    py: 2,
    bg: 'white',
    borderTop: 1,
    borderTopColor: 'black10',
    fontSize: 1,
    color: 'black80',
    lineHeight: 2
  })}
`

export const SettingsCompareSlider = () => {
  const [activeLabel, setActiveLabel] = useState(null)

  const handlePositionChange = useCallback(position => {
    if (position < 49) setActiveLabel('print')
    else if (position > 51) setActiveLabel('screen')
    else setActiveLabel(null)
  }, [])

  return (
    <CompareSliderBlock>
      <ReactCompareSlider
        onPositionChange={handlePositionChange}
        itemOne={
          <ReactCompareSliderImage
            src='/images/pdf-example-screen.jpg'
            alt='PDF generated with Screen View — web layout preserved'
          />
        }
        itemTwo={
          <ReactCompareSliderImage
            src='/images/pdf-example-print.jpg'
            alt='PDF generated with Print Version — print-optimized layout'
          />
        }
      />
      <CompareSliderFooter>
        <span
          style={{ color: activeLabel === 'print' ? colors.link : undefined }}
        >
          ← <b>Print Version</b>
        </span>
        <span
          style={{ color: activeLabel === 'screen' ? colors.link : undefined }}
        >
          <b>Screen View</b> →
        </span>
      </CompareSliderFooter>
    </CompareSliderBlock>
  )
}
