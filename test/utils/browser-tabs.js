const tabs = page => page.all(node => node.attributes.role === 'tab')

export const browserTab = (page, name) =>
  tabs(page).find(node => node.textContent === name)

export const selectedBrowserTab = page =>
  tabs(page).find(node => String(node.attributes['aria-selected']) === 'true')
    ?.textContent
