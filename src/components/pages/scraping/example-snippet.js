import { sdkExample } from 'components/patterns/ExamplesSwitcher'

const LINE_WIDTH = 80
const INDENT = '  '
const IDENTIFIER = /^[\w$]+$/

const isCollection = value => typeof value === 'object' && value !== null

const formatPrimitive = value =>
  typeof value === 'string'
    ? `'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`
    : String(value)

const formatKey = key => (IDENTIFIER.test(key) ? key : formatPrimitive(key))

const entriesOf = (value, formatEntry) =>
  Array.isArray(value)
    ? value.map(item => formatEntry(item))
    : Object.entries(value).map(
      ([key, item]) => `${formatKey(key)}: ${formatEntry(item)}`
    )

const formatInline = value => {
  if (!isCollection(value)) return formatPrimitive(value)
  const entries = entriesOf(value, formatInline).join(', ')
  return Array.isArray(value) ? `[${entries}]` : `{ ${entries} }`
}

const formatBroken = (value, indent) => {
  const [open, close] = Array.isArray(value) ? '[]' : '{}'
  const inner = indent + INDENT
  const lines = entriesOf(value, item => formatInline(item)).map(
    (line, index) => {
      if (inner.length + line.length < LINE_WIDTH) return inner + line
      const [key, item] = Object.entries(value)[index]
      if (!isCollection(item)) return inner + line
      const label = Array.isArray(value) ? '' : `${formatKey(key)}: `
      return `${inner}${label}${formatBroken(item, inner)}`
    }
  )
  return `${open}\n${lines.join(',\n')}\n${indent}${close}`
}

const formatCall = (method, args) => {
  const [url, ...rest] = args
  const opening = `${method}(${formatInline(url)}, {`
  if (rest.length === 1 && opening.length <= LINE_WIDTH) {
    return `${method}(${formatInline(url)}, ${formatBroken(rest[0], '')})`
  }
  const lines = args.map(arg => {
    const inline = INDENT + formatInline(arg)
    return inline.length < LINE_WIDTH
      ? inline
      : INDENT + formatBroken(arg, INDENT)
  })
  return `${method}(\n${lines.join(',\n')}\n)`
}

const callOf = ({ url, data, network, apiKey, meta, ...options }) => {
  const rest = Object.keys(options).length > 0 ? [options] : []
  return network
    ? formatCall('const network = await microlink.network', [
      url,
      network,
      ...rest
    ])
    : formatCall(
      `const { ${Object.keys(data).join(', ')} } = await microlink.extract`,
      [url, data, ...rest]
    )
}

const commentOf = response =>
  `→ ${formatBroken(response, '')}`
    .split('\n')
    .map(line => `// ${line}`)
    .join('\n')

export const toPanel = ({ id, title, description, request, response }) => ({
  id,
  title,
  description,
  snippet: sdkExample(
    `${callOf(request)}

console.log({ ${Object.keys(response).join(', ')} })
${commentOf(response)}`
  )
})
