import React from 'react'
import styled from 'styled-components'

export const compileCssProp = ({ default: Component }) => {
  const Compiled = styled(Component)``
  return {
    default: ({ css, ...props }) =>
      css ? <Compiled {...props} /> : <Component {...props} />
  }
}
