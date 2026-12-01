import { createRequire } from 'node:module'
import React from 'react'

const require = createRequire(import.meta.url)
const requireFromGatsby = createRequire(require.resolve('gatsby/package.json'))
const requireFromPlugin = createRequire(
  require.resolve('gatsby-plugin-styled-components/package.json')
)

const { transformSync } = requireFromGatsby('@babel/core')

const { code } = transformSync(
  'exports.default = ({ css, ...props }) => <Component {...props} css={css} />',
  {
    babelrc: false,
    configFile: false,
    filename: 'css-prop.js',
    presets: [requireFromGatsby.resolve('babel-preset-gatsby')],
    plugins: [requireFromPlugin.resolve('babel-plugin-styled-components')]
  }
)

const compileWithCss = Component => {
  const exports = {}
  // eslint-disable-next-line no-new-func
  new Function('require', 'exports', 'React', 'Component', code)(
    requireFromPlugin,
    exports,
    React,
    Component
  )
  return exports.default
}

export const compileCssProp = ({ default: Component }) => {
  const Compiled = compileWithCss(Component)
  return {
    default: props =>
      props.css ? <Compiled {...props} /> : <Component {...props} />
  }
}
