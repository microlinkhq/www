import { useState, createElement, useEffect, useRef } from 'react'
import { aspectRatio } from 'helpers/aspect-ratio'
import { template } from 'helpers/template'

import Placeholder from '../../components/elements/Placeholder/Placeholder'

const compute = (obj, key, value) =>
  typeof obj[key] === 'function' ? obj[key](value) : obj[key]

const isDataURI = (str = '') => str.startsWith('data:')

const computedProps = (attr, compiledAttr, props, { isLoading }) => {
  const style = compute(props, 'style', isLoading)
  const height = compute(props, 'height', isLoading)
  const width = compute(props, 'width', isLoading) || aspectRatio.width
  return { ...props, [attr]: compiledAttr, style: { height, width, ...style } }
}

export const decodeLatest = (tag, { onLoad, onError }) => {
  let isCurrent = true
  tag.decode().then(
    () => isCurrent && onLoad(),
    error => isCurrent && onError(error)
  )
  return () => {
    isCurrent = false
  }
}

export const withLazy = (Component, { tagName = 'img', attr = 'src' } = {}) => {
  const LazyWrapper = componentProps => {
    const [isLoading, setLoading] = useState(!isDataURI(componentProps[attr]))
    const { [attr]: rawAttribute, onLazyError, ...props } = componentProps
    const compiledAttr = template(rawAttribute)
    const onLazyErrorRef = useRef(onLazyError)

    useEffect(() => {
      onLazyErrorRef.current = onLazyError
    })

    useEffect(() => {
      const tag = document.createElement(tagName)
      tag[attr] = compiledAttr
      return decodeLatest(tag, {
        onLoad: () => setLoading(false),
        onError: error => {
          console.error('[hook/with-lazy]', error)
          if (typeof onLazyErrorRef.current === 'function') {
            onLazyErrorRef.current(error)
          }
        }
      })
    }, [compiledAttr])

    if (!componentProps[attr]) {
      return createElement(Placeholder.Empty, props)
    }

    return createElement(
      isLoading ? Placeholder : Component,
      computedProps(attr, compiledAttr, props, { isLoading })
    )
  }

  LazyWrapper.Component = Component

  return LazyWrapper
}
