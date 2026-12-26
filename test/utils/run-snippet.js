const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor

const OUTPUT_PREFIX = '// '
const MORE_OUTPUT = '…'

export const printedBy = snippet =>
  snippet
    .split('\n')
    .filter(line => line.startsWith(OUTPUT_PREFIX))
    .map(line => line.slice(OUTPUT_PREFIX.length))
    .filter(line => line !== MORE_OUTPUT)

export const runSnippet = async (snippet, microlink) => {
  const lines = []
  const console = { log: (...values) => lines.push(values.join(' ')) }
  await new AsyncFunction('microlink', 'console', snippet)(microlink, console)
  return lines
}
