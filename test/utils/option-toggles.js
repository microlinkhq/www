import { act } from 'react'

export const optionCheckbox = (page, name) =>
  page.all(
    node =>
      node.nodeName === 'INPUT' &&
      node.attributes.type === 'checkbox' &&
      node.attributes.name === name
  )[0]

export const setOption = (page, name, checked) =>
  act(async () =>
    page.props(optionCheckbox(page, name)).onChange({ target: { checked } })
  )

export const lastQuery = () =>
  Object.fromEntries(
    new URLSearchParams(globalThis.__fetchApi.mock.calls.at(-1)[0])
  )
