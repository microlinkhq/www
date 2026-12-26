import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'

const FLAG_WIDTH = 21
const FLAG_HEIGHT = 14

const FlagImage = styled.img(
  theme({ display: 'block', flexShrink: 0, borderRadius: 2, boxShadow: 0 })
)

export const Flag = ({ code }) => (
  <FlagImage
    src={`/images/flags/${code}.svg`}
    alt=''
    width={FLAG_WIDTH}
    height={FLAG_HEIGHT}
    loading='lazy'
    decoding='async'
  />
)
