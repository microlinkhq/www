import { createContext, createElement, isValidElement, useContext } from 'react'

const NO_DATES = {}

const PageDatesContext = createContext(NO_DATES)

const findPageContext = element => {
  if (!isValidElement(element)) return undefined
  const { pageContext, children } = element.props
  return pageContext ?? findPageContext(children)
}

export const usePageDates = () => useContext(PageDatesContext)

export const withPageDates = ({ element }) => {
  const dates = findPageContext(element)?.dates
  return dates
    ? createElement(PageDatesContext.Provider, { value: dates }, element)
    : element
}
