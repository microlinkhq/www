const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor

const OUTPUT_PREFIX = '// '
const MORE_OUTPUT = '…'

const outputComments = snippet =>
  snippet
    .split('\n')
    .map(line => line.trimStart())
    .filter(line => line.startsWith(OUTPUT_PREFIX))
    .map(line => line.slice(OUTPUT_PREFIX.length))

export const printedBy = snippet =>
  outputComments(snippet).filter(line => line !== MORE_OUTPUT)

export const printsMore = snippet =>
  outputComments(snippet).includes(MORE_OUTPUT)

export const runSnippet = async (snippet, microlink) => {
  const lines = []
  const console = { log: (...values) => lines.push(values.join(' ')) }
  await new AsyncFunction('microlink', 'console', snippet)(microlink, console)
  return lines
}
