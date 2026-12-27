import { renderMarkup } from './render-markup'

const PHONE = null
const SCREENS = [
  PHONE,
  '@media screen and (min-width: 600px)',
  '@media screen and (min-width: 768px)',
  '@media screen and (min-width: 1200px)'
]

export const stylesPerScreen = (element, property) =>
  Array.from(
    renderMarkup(element).matchAll(/data-style="([^"]*)"/g),
    ([, style]) => JSON.parse(style.replaceAll('&quot;', '"'))
  )
    .map(style =>
      SCREENS.map(screen =>
        screen ? style[screen]?.[property] : style[property]
      )
    )
    .filter(([, ...widerScreens]) => widerScreens.some(Boolean))
