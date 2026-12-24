import {
  border,
  color,
  compose,
  layout,
  position,
  space,
  variant
} from '@techstack/styled-system'

import styled from 'styled-components'
import { withoutContrastOverColor } from '../../theme/css'

const boxStyles = compose(
  border,
  color,
  layout,
  position,
  space,
  variant({ key: 'button' })
)

const Box = styled('div')(props => boxStyles(withoutContrastOverColor(props)))

export default Box
