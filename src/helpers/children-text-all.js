import { Children, isValidElement } from 'react'

export const childrenTextAll = children =>
  Children.toArray(children).reduce(
    (acc, child) =>
      acc +
      (isValidElement(child) ? childrenTextAll(child.props.children) : child),
    ''
  )
