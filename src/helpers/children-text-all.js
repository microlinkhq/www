import { Children, isValidElement } from 'react'

import { hasChildren } from './has-children'

export const childrenTextAll = children =>
  Children.toArray(children).reduce((acc, child) => {
    if (hasChildren(child)) return acc + childrenTextAll(child.props.children)
    else return isValidElement(child) ? acc : acc + child
  }, '')
