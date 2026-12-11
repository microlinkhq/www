import { act } from 'react'
import { vi } from 'vitest'

const tabs = page => page.all(node => node.attributes.role === 'tab')

export const browserTab = (page, name) =>
  tabs(page).find(node => node.textContent === name)

export const selectedBrowserTab = page =>
  tabs(page).find(node => String(node.attributes['aria-selected']) === 'true')
    ?.textContent

export const openedRequest = async page => {
  const open = vi.fn()
  window.open = open
  await act(async () =>
    page.props(page.byLabel('Open API request in a new tab')).onClick()
  )
  return open.mock.calls[0][0]
}
