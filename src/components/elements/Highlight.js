'use strict'

import React, { useState, useCallback, useEffect } from 'react'
import { highlight } from 'components/keyframes'
import styled, { css } from 'styled-components'
import { usePrevious } from 'components/hook/use-previous'
import Box from './Box'

const HIGHLIGHT_DURATION = 1000

const highlightCss = css`
  animation-name: ${highlight};
  animation-duration: ${HIGHLIGHT_DURATION}ms;
`

const HighlightBase = styled(Box)`
  ${props => props.$isHighlight && highlightCss};
`

const Highlight = ({ sx, ...props }) => {
  const [, updateState] = useState()
  const previous = usePrevious(props.children)
  const forceUpdate = useCallback(() => updateState({}), [])

  const isHighlight = previous ? props.children !== previous : false

  useEffect(() => {
    if (!isHighlight) return
    const timer = setTimeout(forceUpdate, HIGHLIGHT_DURATION)
    return () => clearTimeout(timer)
  })

  return <HighlightBase $isHighlight={isHighlight} {...props} />
}

export default Highlight
