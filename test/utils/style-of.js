import theme from '../../src/theme'

const resolve = css => {
  if (Array.isArray(css)) return Object.assign({}, ...css.map(resolve))
  return typeof css === 'function' ? css({ theme }) : css ?? {}
}

export const styleOf = css => JSON.stringify(resolve(css))
