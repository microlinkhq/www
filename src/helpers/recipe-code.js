const toSdkSource = source =>
  source
    .replace(
      /const \{ data \} = await mql\(/g,
      'const data = await microlink.metadata('
    )
    .replace(
      /const result = await mql\(/g,
      'const result = await microlink.metadata('
    )
    .replace(/\bmql\(/g, 'microlink.metadata(')
    .replace(/\bresult\.data\b/g, 'result')

const SDK_PREAMBLE = `import createClient from 'microlink.io'

const microlink = createClient()`

const takesOnlyOptions = recipe => /^(async )?\(?opts\b/.test(recipe)

const toArguments = recipe =>
  takesOnlyOptions(recipe) ? '' : `'${recipe.meta.examples[0]}'`

const getDataCode = (recipe, { name }) => `${SDK_PREAMBLE}

const ${name} = ${toSdkSource(recipe.toString())}

const result = await ${name}(${toArguments(recipe)})

console.log(result)`

const getFunctionCode = (recipe, { name }) => `${SDK_PREAMBLE}

const code = ${recipe.code}

const ${name} = (url, props) => microlink.function(url, code, props)

const { value } = await ${name}('${recipe.meta.examples[0]}')

console.log(value)`

export const recipeCode = (recipe, { name }) =>
  (recipe.code ? getFunctionCode : getDataCode)(recipe, { name })
