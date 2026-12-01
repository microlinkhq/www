import features from '@microlink/recipes/by-feature'
import providers from '@microlink/recipes/by-provider'

const withType = (recipes, type) =>
  Object.entries(recipes).map(([key, { meta }]) => [key, { ...meta, type }])

export default [
  ...withType(features, 'feature'),
  ...withType(providers, 'provider')
]
