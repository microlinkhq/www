import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const requireFromGatsby = createRequire(require.resolve('gatsby/package.json'))
const requireFromPlugin = createRequire(
  require.resolve('gatsby-plugin-styled-components/package.json')
)

const CSS_PROP_IMPORT = /\?css-prop$/

export const cssPropPlugin = () => ({
  name: 'compile-css-prop',
  enforce: 'pre',
  transform (code, id) {
    if (!CSS_PROP_IMPORT.test(id)) return
    const { transformSync } = requireFromGatsby('@babel/core')
    return transformSync(code, {
      babelrc: false,
      configFile: false,
      filename: id.replace(CSS_PROP_IMPORT, ''),
      sourceMaps: true,
      parserOpts: { plugins: ['jsx'] },
      plugins: [requireFromPlugin.resolve('babel-plugin-styled-components')]
    })
  }
})
