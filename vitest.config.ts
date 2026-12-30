/// <reference types="vitest" />
import path from 'node:path'
import { defineConfig } from 'vite'
import { cssPropPlugin } from './test/utils/css-prop-plugin.mjs'

const SRC = path.resolve('src')
const FIXTURES = path.resolve('test/utils/fixtures')

const INTEGRATIONS_MANIFEST = {
  find: /^.*\/data\/integrations\.json$/,
  replacement: `${FIXTURES}/integrations.json`
}

const project = (name: string) => ({
  extends: true,
  test: { name, include: [`test/${name}/**/*.{js,mjs}`] }
})

const unit = {
  ...project('unit'),
  plugins: [cssPropPlugin()],
  oxc: { lang: 'jsx' as const, include: /\.js(\?css-prop)?$/, exclude: /node_modules/ },
  resolve: {
    alias: [
      { find: /^(theme|components|data|helpers)(\/|$)/, replacement: `${SRC}/$1$2` },
      INTEGRATIONS_MANIFEST,
      {
        find: /^.*\/data\/analytics\.json$/,
        replacement: `${FIXTURES}/analytics.json`
      },
      {
        find: /^.*\/data\/formats$/,
        replacement: `${FIXTURES}/formats.js`
      },
      {
        find: /^.*\/data\/oss\.json$/,
        replacement: `${FIXTURES}/oss.js`
      },
      {
        find: /^.*\/data\/demo-links$/,
        replacement: `${FIXTURES}/demo-links.js`
      },
      {
        find: /^.*\/static\/user-agents\.json$/,
        replacement: `${FIXTURES}/user-agents.js`
      },
      {
        find: /^.*\/static\/data\/hero-demo\/markdown\.json$/,
        replacement: `${FIXTURES}/hero-demo-markdown.js`
      }
    ]
  }
}

export default defineConfig({
  test: {
    globalSetup: ['./test/utils/temp-root.js'],
    projects: [
      unit,
      { ...project('integration'), resolve: { alias: [INTEGRATIONS_MANIFEST] } },
      project('e2e')
    ]
  }
})
