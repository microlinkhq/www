export const keepInputFocused = event => event.preventDefault()

export const keepAddressFocused = event => {
  if (document.activeElement?.tagName === 'INPUT') event.preventDefault()
}
