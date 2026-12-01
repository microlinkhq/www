import { describe, expect, test } from 'vitest'

import {
  RECIPE_DESCRIPTIONS,
  recipeMetaDescription
} from '../../../src/helpers/recipe-description'

const provider = {
  key: 'newProvider',
  name: 'Example',
  domain: 'example.com',
  isProvider: true
}

const feature = {
  key: 'newFeature',
  name: 'Links',
  domain: 'microlink.io',
  isProvider: false
}

describe('recipeMetaDescription', () => {
  test('uses the description written for the recipe', () => {
    expect(
      recipeMetaDescription({ ...provider, key: 'amazon', name: 'Amazon' })
    ).toBe(RECIPE_DESCRIPTIONS.amazon)
  })

  test('names the site of a new provider recipe', () => {
    expect(recipeMetaDescription(provider)).toBe(
      'Example recipe for example.com. JavaScript code for the Microlink SDK, with an example URL.'
    )
  })

  test('extends the short description of a new feature recipe', () => {
    expect(
      recipeMetaDescription({ ...feature, description: 'List all the links.' })
    ).toBe(
      'List all the links. JavaScript code for the Microlink SDK, with an example URL.'
    )
  })

  test.each([70, 160])(
    'keeps a package description of %i characters',
    length => {
      const description = 'a'.repeat(length)
      expect(recipeMetaDescription({ ...feature, description })).toBe(
        description
      )
    }
  )

  test.each([undefined, '', 'a'.repeat(161)])(
    'names a new feature recipe when its description is %j',
    description => {
      expect(recipeMetaDescription({ ...feature, description })).toBe(
        'Links recipe. JavaScript code for the Microlink SDK, with an example URL.'
      )
    }
  )

  test('keeps the shortest fallback long enough', () => {
    const text = recipeMetaDescription({ ...feature, name: 'PDF' })
    expect(text.length).toBeGreaterThanOrEqual(70)
  })
})
