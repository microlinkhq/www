import styled from 'styled-components'
import { theme, touchTargets } from 'theme'

import Select from 'components/elements/Select/Select'

export const COMPACT_FIELD_HEIGHT = [
  touchTargets.minHeight,
  '32px',
  '32px',
  '32px'
]

export const MOBILE_SAFE_FONT_SIZE = [1, 0, 0, 0]

const quietControl = {
  minHeight: COMPACT_FIELD_HEIGHT,
  fontFamily: 'sans',
  fontSize: MOBILE_SAFE_FONT_SIZE,
  fontWeight: 'bold',
  bg: 'transparent',
  color: 'black60',
  border: 0,
  borderRadius: 2,
  '&:hover': { color: 'black', bg: 'gray1' },
  '&:focus-visible': { outline: '2px solid', outlineColor: 'link' }
}

export const CompactSelect = styled(Select)`
  field-sizing: content;
  ${theme({
    ...quietControl,
    width: 'auto',
    py: 0,
    boxShadow: 'none'
  })}
`
