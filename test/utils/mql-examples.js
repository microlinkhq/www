import { execFileSync } from 'node:child_process'
import fs from 'node:fs'

const MQL_OBJECT_OPENERS = [
  { opener: 'mqlCode={{', depth: 2 },
  { opener: 'mqlCode: {', depth: 1 },
  { opener: 'mql: {', depth: 1 },
  { opener: 'request: {', depth: 1 }
]

export const CARRIES_KEY = /\bapiKey:|\bpro: true\b/

const trackedFiles = (...paths) =>
  execFileSync('git', ['ls-files', '-z', '--', ...paths], { encoding: 'utf8' })
    .split('\0')
    .filter(Boolean)

export const DOCS = trackedFiles('src/content').filter(file =>
  file.endsWith('.md')
)

export const SOURCES = trackedFiles('src').filter(file =>
  /\.(?:md|js|jsx)$/.test(file)
)

export const read = file => fs.readFileSync(file, 'utf8')

const closingBraceOf = (text, start, openDepth) => {
  const templateDepths = []
  let depth = openDepth
  let quote = null
  for (let index = start; index < text.length; index++) {
    const char = text[index]
    if (quote) {
      if (char === '\\') index++
      else if (quote === '`' && char === '$' && text[index + 1] === '{') {
        templateDepths.push(depth++)
        quote = null
        index++
      } else if (char === quote) quote = null
      continue
    }
    if (char === '"' || char === "'" || char === '`') quote = char
    else if (char === '{') depth++
    else if (char === '}') {
      depth--
      if (depth === templateDepths.at(-1)) {
        templateDepths.pop()
        quote = '`'
      } else if (depth === 0) return index
    }
  }
  throw new Error(`unbalanced block at ${start}`)
}

const blockFrom = (text, start, depth) =>
  text.slice(start, closingBraceOf(text, start, depth) - depth + 1)

const inlineBlocks = text =>
  MQL_OBJECT_OPENERS.flatMap(({ opener, depth }) => {
    const blocks = []
    for (
      let from = text.indexOf(opener);
      from !== -1;
      from = text.indexOf(opener, from + 1)
    ) {
      blocks.push(blockFrom(text, from + opener.length, depth))
    }
    return blocks
  })

const IDENTIFIER_MQL_CODE = /\bmqlCode=\{([A-Za-z_$][\w$]*)\}/g

const declarationsOf = (text, name) =>
  text.matchAll(
    new RegExp(
      `\\b(?:const|let)\\s+${name.replace(/\$/g, '\\$')}\\s*=\\s*\\{`,
      'g'
    )
  )

const identifierBlocks = text =>
  [...text.matchAll(IDENTIFIER_MQL_CODE)].flatMap(([, name]) =>
    [...declarationsOf(text, name)].map(declaration =>
      blockFrom(text, declaration.index + declaration[0].length, 1)
    )
  )

export const mqlObjects = text => [
  ...inlineBlocks(text),
  ...identifierBlocks(text)
]

export const firstLine = block => block.trim().split('\n')[0]

export const optionKey = name => new RegExp(`(?:^|[{,])\\s*${name}:`)

export const codeFences = text =>
  [...text.matchAll(/```[a-z]*\n([\s\S]*?)```/g)].map(([, code]) => code)

export const keylessExamples = option =>
  SOURCES.flatMap(file =>
    mqlObjects(read(file))
      .filter(block => optionKey(option).test(block))
      .filter(block => !CARRIES_KEY.test(block))
      .map(block => `${file} → ${firstLine(block)}`)
  )
