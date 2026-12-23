import { theme } from 'theme'
import React, { useCallback, useState } from 'react'
import {
  ReactCompareSlider,
  ReactCompareSliderImage
} from 'react-compare-slider'

import Box from 'components/elements/Box'
import { ApiUrlBar } from 'components/patterns/ApiUrlBar'

export const AdblockCompare = () => {
  const [adblock, setAdblock] = useState(true)

  const handlePositionChange = useCallback(position => {
    setAdblock(position < 51)
  }, [])

  const apiUrl = `https://api.microlink.io?screenshot&url=https://ft.com&adblock=${adblock}`

  return (
    <Box
      css={[
        theme({
          width: '100%',
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: 3,
          lineHeight: 0
        }),
        {
          '& img': { display: 'block', width: '100%', height: 'auto' }
        }
      ]}
    >
      <ReactCompareSlider
        onPositionChange={handlePositionChange}
        itemOne={
          <ReactCompareSliderImage
            src='/images/M4jeZNS.png'
            alt='Website screenshot without adblock: cookie banner visible'
          />
        }
        itemTwo={
          <ReactCompareSliderImage
            src='/images/FrmIQOj.png'
            alt='Website screenshot with adblock: clean capture'
          />
        }
      />
      <ApiUrlBar url={apiUrl} wrap />
    </Box>
  )
}
