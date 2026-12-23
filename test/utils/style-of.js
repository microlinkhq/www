import theme from '../../src/theme'

const resolve = css => {
  if (Array.isArray(css)) return Object.assign({}, ...css.map(resolve))
  return typeof css === 'function' ? css({ theme }) : css ?? {}
}

export const styleOf = css => JSON.stringify(resolve(css))

export const stylesIn = (markup, attribute) =>
  Array.from(
    markup.matchAll(new RegExp(`${attribute}="([^"]*)"`, 'g')),
    ([, style]) => style.replaceAll('&quot;', '"')
  )
