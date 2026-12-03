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

export const CompactSelect = styled(Select)(
  theme({
    width: 'auto',
    minHeight: COMPACT_FIELD_HEIGHT,
    py: 0,
    fontFamily: 'sans',
    fontSize: MOBILE_SAFE_FONT_SIZE,
    color: 'black80',
    borderRadius: 2
  })
)
