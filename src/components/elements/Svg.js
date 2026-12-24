import { compose, color, space, layout, system } from '@techstack/styled-system'
import styled from 'styled-components'
import React from 'react'
import { withoutContrastOverColor } from '../../theme/css'

const transform = system({
  prop: 'transform',
  cssProperty: 'transform'
})

const svgStyles = compose(color, space, layout, transform)

const StyledSvg = styled('svg')(props =>
  svgStyles(withoutContrastOverColor(props))
)

const Svg = props => <StyledSvg fill='currentColor' {...props} />

export default Svg
