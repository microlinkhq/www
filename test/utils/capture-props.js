import { createElement } from 'react'

export const captureProps = (Component, store) => props => {
  store.props = props
  return createElement(Component, props)
}
