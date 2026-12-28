import { sdkPreamble, toFieldsBinding } from 'helpers/mql-code'
import { usesApiKey } from 'helpers/needs-api-key'

const LINE_WIDTH = 80
const INDENT = '  '
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

const LINE_SEPARATORS = /[\u2028\u2029]/g

const isCollection = value => typeof value === 'object' && value !== null

const countOf = (text, character) => text.split(character).length - 1

const formatString = value => {
  const quote = countOf(value, "'") > countOf(value, '"') ? '"' : "'"
  const escaped = JSON.stringify(value)
    .slice(1, -1)
    .replaceAll('\\"', '"')
    .replaceAll(quote, `\\${quote}`)
    .replace(LINE_SEPARATORS, char => `\\u${char.charCodeAt(0).toString(16)}`)
  return `${quote}${escaped}${quote}`
}

const formatPrimitive = value =>
  typeof value === 'string' ? formatString(value) : String(value)

const formatLabel = key => `${IDENTIFIER.test(key) ? key : formatString(key)}: `

const formatInline = value => {
  if (!isCollection(value)) return formatPrimitive(value)
  if (Array.isArray(value)) return `[${value.map(formatInline).join(', ')}]`
  const entries = Object.entries(value)
    .map(([key, item]) => formatLabel(key) + formatInline(item))
    .join(', ')
  return entries ? `{ ${entries} }` : '{}'
}

const formatLine = (indent, label, value) => {
  const line = indent + label + formatInline(value)
  return line.length < LINE_WIDTH || !isCollection(value)
    ? line
    : indent + label + formatBroken(value, indent)
}

const formatBroken = (value, indent) => {
  const isArray = Array.isArray(value)
  const [open, close] = isArray ? '[]' : '{}'
  const lines = Object.entries(value).map(([key, item]) =>
    formatLine(indent + INDENT, isArray ? '' : formatLabel(key), item)
  )
  return `${open}\n${lines.join(',\n')}\n${indent}${close}`
}

const formatCall = (method, args) => {
  const [url, ...rest] = args
  const opening = `${method}(${formatInline(url)}, {`
  if (
    rest.length === 1 &&
    isCollection(rest[0]) &&
    opening.length <= LINE_WIDTH
  ) {
    return `${method}(${formatInline(url)}, ${formatBroken(rest[0], '')})`
  }
  const lines = args.map(arg => formatLine(INDENT, '', arg))
  return `${method}(\n${lines.join(',\n')}\n)`
}

const describeCall = (data, network) => {
  if (network && !data) {
    return {
      method: 'network',
      binding: 'network',
      input: network,
      logged: '{ network }'
    }
  }
  const binding = toFieldsBinding(Object.keys(data))
  return {
    method: 'extract',
    binding,
    input: data,
    logged: binding,
    extraOptions: network && { network }
  }
}

const toCall = ({ url, data, network, apiKey, meta, ...options }) => {
  const { method, binding, input, logged, extraOptions } = describeCall(
    data,
    network
  )
  const sent = { ...extraOptions, ...options, ...(meta && { meta }) }
  const rest = Object.keys(sent).length > 0 ? [sent] : []
  return {
    code: formatCall(`const ${binding} = await microlink.${method}`, [
      url,
      input,
      ...rest
    ]),
    logged
  }
}

const commentOf = response =>
  `→ ${formatBroken(response, '')}`
    .split('\n')
    .map(line => `// ${line}`)
    .join('\n')

export const toPanel = ({ id, title, description, request, response }) => {
  const { code, logged } = toCall(request)
  return {
    id,
    title,
    description,
    snippet: `${sdkPreamble(usesApiKey(request))}

${code}

console.log(${logged})
${commentOf(response)}`
  }
}
