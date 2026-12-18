const MICROLINK_FREE_API_URL = 'https://api.microlink.io'
const MICROLINK_PRO_API_URL = 'https://pro.microlink.io'

const getApiUrl = apiKey =>
  apiKey ? MICROLINK_PRO_API_URL : MICROLINK_FREE_API_URL

/**
 * Generate code snippets for different languages and tools to call Microlink API
 * @param {string} url - The target URL to analyze
 * @param {Object} options - Additional query parameters for the API
 * @returns {Object} Object containing code snippets for different languages
 */
export const mqlCode = (url, options = {}) => {
  if (!url || typeof url !== 'string') {
    throw new Error('URL parameter is required and must be a string')
  }

  const sdkOptions = withEmptyChunksEnabled(options)
  const { binding, sdkMethod, ...publicOptions } = sdkOptions

  const cliCommand = generateCliCommand(url, publicOptions)

  const codeSnippets = {
    ...(cliCommand && { CLI: cliCommand }),
    cURL: generateCurlCommand(url, publicOptions),
    JavaScript: generateJavaScriptCode(url, sdkOptions),
    Python: generatePythonCode(url, publicOptions),
    Ruby: generateRubyCode(url, publicOptions),
    PHP: generatePhpCode(url, publicOptions),
    Golang: generateGolangCode(url, publicOptions)
  }

  return codeSnippets
}

export const sdkPreamble = apiKey => `import createClient from 'microlink.io'

const microlink = createClient(${
  apiKey ? `{ apiKey: ${JSON.stringify(apiKey)} }` : ''
})`

const CONTENT_OPTIONS = ['selector', 'selectorAll', 'type']

const CONTENT_METHOD_OPTIONS = {
  markdown: [...CONTENT_OPTIONS, 'exclude', 'toc', 'images', 'links', 'chunk'],
  html: CONTENT_OPTIONS,
  text: CONTENT_OPTIONS
}

const CONTENT_METHODS = Object.keys(CONTENT_METHOD_OPTIONS)

const FORMAT_SHORTHANDS = ['markdown', 'text']

const isOptionObject = value =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const toShorthandRule = (format, value) => {
  if (value === true) return { attr: format }
  if (isOptionObject(value)) return { ...value, attr: format }
}

const isEmptyOptionObject = value =>
  isOptionObject(value) && Object.keys(value).length === 0

const withChunkEnabled = rule =>
  isEmptyOptionObject(rule.chunk) ? { ...rule, chunk: true } : rule

const isMarkdownRule = rule => isOptionObject(rule) && rule.attr === 'markdown'

const isFunctionRequest = options => typeof options.function === 'string'

const withEmptyChunksEnabled = options => {
  if (isFunctionRequest(options)) return options
  const { markdown, data } = options
  return {
    ...options,
    ...(isOptionObject(markdown) && { markdown: withChunkEnabled(markdown) }),
    ...(isOptionObject(data) && {
      data: Object.fromEntries(
        Object.entries(data).map(([name, rule]) => [
          name,
          isMarkdownRule(rule) ? withChunkEnabled(rule) : rule
        ])
      )
    })
  }
}

const expandFormatShorthands = options => {
  if (isFunctionRequest(options)) return options
  const expanded = { ...options }
  const rules = {}
  for (const format of FORMAT_SHORTHANDS) {
    const value = options[format]
    if (value === false) {
      delete expanded[format]
      continue
    }
    const rule = toShorthandRule(format, value)
    if (!rule || Object.hasOwn(options.data ?? {}, format)) continue
    delete expanded[format]
    rules[format] = rule
  }
  return Object.keys(rules).length > 0
    ? { ...expanded, data: { ...options.data, ...rules } }
    : expanded
}

const COLLECTION_METHODS = {
  emails: { selector: 'html', attr: 'html', type: 'email' },
  links: { selectorAll: 'a', attr: 'href', type: 'url' },
  images: { selectorAll: 'img', attr: 'src', type: 'url' }
}

const isContentConversion = data => {
  const keys = Object.keys(data)
  if (keys.length !== 1 || !CONTENT_METHODS.includes(keys[0])) return false
  const [method] = keys
  const rule = data[method]
  return (
    rule !== null &&
    typeof rule === 'object' &&
    rule.attr === method &&
    Object.keys(rule).every(
      key => key === 'attr' || CONTENT_METHOD_OPTIONS[method].includes(key)
    )
  )
}

const collectionMethodOf = data => {
  const keys = Object.keys(data)
  if (keys.length !== 1) return null
  const method = keys[0]
  const defaults = COLLECTION_METHODS[method]
  const rule = data[method]
  if (
    !defaults ||
    !rule ||
    typeof rule !== 'object' ||
    rule.type !== defaults.type
  ) {
    return null
  }
  return method
}

const collectionExtras = (rule, defaults) =>
  Object.fromEntries(
    Object.entries(rule).filter(([key, value]) => value !== defaults[key])
  )

const toFieldNames = fields => [
  ...new Set(fields.map(field => field.split('.')[0]))
]

const toHeaderName = key =>
  key
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/_/g, '-')
    .toLowerCase()

const toForwardedHeaders = headers =>
  Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [
      key.toLowerCase().startsWith('x-api-header-')
        ? key.toLowerCase()
        : `x-api-header-${toHeaderName(key)}`,
      value
    ])
  )

const getFieldList = (meta, filter) => {
  if (typeof filter === 'string') {
    const fields = filter
      .split(',')
      .map(field => field.trim())
      .filter(field => field && field !== 'insights')
    if (fields.length > 0) return toFieldNames(fields)
  }
  if (meta !== null && typeof meta === 'object') {
    const fields = Object.keys(meta).filter(key => meta[key])
    if (fields.length > 0) return toFieldNames(fields)
  }
}

const readsDataWithoutSdkMethod = options => Boolean(options.brand)

const translateToSdkCalls = ({ sdkMethod, ...options }) => {
  const { apiKey, meta, filter, embed, ...rest } = options
  const fieldList = getFieldList(meta, filter)

  if (rest.headers !== null && typeof rest.headers === 'object') {
    rest.headers = toForwardedHeaders(rest.headers)
  }

  if (sdkMethod === 'metadata' || readsDataWithoutSdkMethod(rest)) {
    const opts =
      meta === false && readsDataWithoutSdkMethod(rest)
        ? { meta, ...rest }
        : rest
    return [{ method: 'metadata', binding: 'data', opts }]
  }

  if (rest.screenshot && rest.pdf) {
    const { screenshot, pdf, ...shared } = rest
    const screenshotCall = {
      method: 'screenshot',
      binding: 'screenshot',
      opts: { ...(screenshot === true ? {} : screenshot), ...shared }
    }
    const pdfCall = {
      method: 'pdf',
      binding: 'pdf',
      opts: { ...(pdf === true ? {} : pdf), ...shared }
    }
    const keys = Object.keys(rest)
    return keys.indexOf('pdf') < keys.indexOf('screenshot')
      ? [pdfCall, screenshotCall]
      : [screenshotCall, pdfCall]
  }

  if (rest.screenshot) {
    const { screenshot, ...shared } = rest
    return [
      {
        method: 'screenshot',
        binding: 'data',
        opts: { ...(screenshot === true ? {} : screenshot), ...shared }
      }
    ]
  }

  if (rest.pdf) {
    const { pdf, ...shared } = rest
    return [
      {
        method: 'pdf',
        binding: 'data',
        opts: { ...(pdf === true ? {} : pdf), ...shared }
      }
    ]
  }

  if (rest.video) {
    const { video, ...shared } = rest
    return [
      {
        method: 'video',
        binding: 'data',
        opts: { ...(video === true ? {} : video), ...shared }
      }
    ]
  }

  if (rest.audio) {
    const { audio, ...shared } = rest
    return [
      {
        method: 'audio',
        binding: 'data',
        opts: { ...(audio === true ? {} : audio), ...shared }
      }
    ]
  }

  if (rest.insights) {
    const { insights, ...shared } = rest
    const calls = []
    if (insights === true || insights.technologies) {
      calls.push({
        method: 'technologies',
        binding: 'technologies',
        opts: shared
      })
    }
    if (insights === true || insights.lighthouse) {
      calls.push({ method: 'lighthouse', binding: 'report', opts: shared })
    }
    if (
      calls.length === 0 &&
      typeof insights === 'object' &&
      Object.keys(insights).length === 0
    ) {
      calls.push(
        { method: 'technologies', binding: 'technologies', opts: shared },
        { method: 'lighthouse', binding: 'report', opts: shared }
      )
    }
    return calls
  }

  if (rest.iframe) {
    const { iframe, palette, ...shared } = rest
    const calls = [
      {
        method: 'embed',
        binding: '{ html }',
        opts: { ...(iframe === true ? {} : iframe), ...shared }
      }
    ]
    if (palette) {
      calls.push({
        method: 'metadata',
        binding: '{ image, logo }',
        opts: { palette }
      })
    }
    return calls
  }

  if (rest.data) {
    const { data, ...shared } = rest
    if (isContentConversion(data)) {
      const method = Object.keys(data)[0]
      const { attr, ...contentOptions } = data[method]
      return [
        {
          method,
          binding: method,
          opts: { ...contentOptions, ...shared }
        }
      ]
    }
    const collection = collectionMethodOf(data)
    if (collection) {
      const extras = collectionExtras(
        data[collection],
        COLLECTION_METHODS[collection]
      )
      return [
        {
          method: collection,
          binding: collection,
          opts: { ...extras, ...shared }
        }
      ]
    }
    const names =
      fieldList || (embed ? toFieldNames([embed]) : Object.keys(data))
    return [
      {
        method: 'extract',
        binding: `{ ${names.join(', ')} }`,
        rules: data,
        opts: shared
      }
    ]
  }

  if (typeof rest.function === 'string') {
    const { function: fn, binding, ...shared } = rest
    return [
      { method: 'function', binding: binding || '{ value }', fn, opts: shared }
    ]
  }

  return [{ method: 'metadata', binding: 'data', opts: rest }]
}

const toJsUrl = url =>
  `'${String(url)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')}'`

const renderSdkCall = (url, { method, binding, fn, rules, opts }) => {
  const hasOpts = Object.keys(opts).length > 0
  const jsUrl = toJsUrl(url)

  if (method === 'function') {
    const inline = `const ${binding} = await microlink.function(${jsUrl}, ${fn})`
    if (!hasOpts && !fn.includes('\n') && inline.length <= 80) return inline
    const args = [jsUrl, fn.split('\n').join('\n  ')]
    if (hasOpts) args.push(formatJavaScriptObject(opts, 2))
    return `const ${binding} = await microlink.function(\n  ${args.join(
      ',\n  '
    )}\n)`
  }

  if (method === 'extract') {
    const args = [jsUrl, formatJavaScriptObject(rules, 0)]
    if (hasOpts) args.push(formatJavaScriptObject(opts, 0))
    return `const ${binding} = await microlink.extract(${args.join(', ')})`
  }

  const call = hasOpts
    ? `await microlink.${method}(${jsUrl}, ${formatJavaScriptObject(opts, 0)})`
    : `await microlink.${method}(${jsUrl})`
  const inline = `const ${binding} = ${call}`
  if (!hasOpts && inline.length > 80) return `const ${binding} =\n  ${call}`
  return inline
}

export const sdkCall = (url, options = {}) =>
  translateToSdkCalls(expandFormatShorthands(options))
    .map(call => renderSdkCall(url, call))
    .join('\n\n')

const generateJavaScriptCode = (url, options = {}) =>
  `${sdkPreamble(options.apiKey)}\n\n${sdkCall(url, options)}`

const NEEDS_JSON_ESCAPE = /[\\\n\r]/

/**
 * Format JavaScript object literal with proper indentation and unquoted keys
 * @param {*} obj - Object to format
 * @param {number} indent - Current indentation level
 * @returns {string} Formatted JavaScript object string
 */
const formatJavaScriptObject = (obj, indent = 0) => {
  if (obj === null) return 'null'
  if (obj === undefined) return 'undefined'
  if (typeof obj === 'string') {
    if (NEEDS_JSON_ESCAPE.test(obj)) return JSON.stringify(obj)
    // Choose appropriate quote style to avoid conflicts
    if (obj.includes('"') && !obj.includes("'")) {
      // String contains double quotes but not single quotes - use single quotes
      return `'${obj}'`
    } else if (obj.includes('"')) {
      // String contains double quotes (and possibly single quotes) - escape double quotes
      return `"${obj.replace(/"/g, '\\"')}"`
    } else {
      // String doesn't contain double quotes - use double quotes
      return `"${obj}"`
    }
  }
  if (typeof obj === 'number' || typeof obj === 'boolean') return String(obj)
  if (Array.isArray(obj)) {
    if (obj.length === 0) return '[]'
    const items = obj.map(item => formatJavaScriptObject(item, indent + 2))
    return `[\n${' '.repeat(indent + 2)}${items.join(
      `,\n${' '.repeat(indent + 2)}`
    )}\n${' '.repeat(indent)}]`
  }

  if (typeof obj === 'object') {
    const entries = Object.entries(obj)
    if (entries.length === 0) return '{}'

    const formattedEntries = entries.map(([key, value]) => {
      // Check if key needs quotes (contains special characters or starts with number)
      const needsQuotes = !/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)
      const formattedKey = needsQuotes ? `"${key}"` : key
      const formattedValue = formatJavaScriptObject(value, indent + 2)
      return `${' '.repeat(indent + 2)}${formattedKey}: ${formattedValue}`
    })

    return `{\n${formattedEntries.join(',\n')}\n${' '.repeat(indent)}}`
  }

  return String(obj)
}

/**
 * Generate Python code using requests library
 * @param {string} url - Target URL
 * @param {Object} options - Additional options (non-flattened)
 * @returns {string} Python code string
 */
const generatePythonCode = (url, options = {}) => {
  // Extract apiKey for special handling
  const { apiKey, ...restOptions } = options

  // Flatten nested objects
  const flattenedOptions = flattenObject(restOptions)

  // Build querystring dictionary
  const queryParams = {
    url,
    ...flattenedOptions
  }

  const querystringEntries = Object.entries(queryParams)
    .map(([key, value]) => {
      const formattedValue = toPythonString(value)
      return `    ${toPythonString(key)}: ${formattedValue}`
    })
    .join(',\n')

  // Build the Python code
  let pythonCode = `import requests

url = "${getApiUrl(apiKey)}/"

querystring = {
${querystringEntries}
}`

  // Add headers if apiKey is present
  if (apiKey) {
    pythonCode += `

headers = {
    "x-api-key": "${apiKey}"
}

response = requests.get(url, params=querystring, headers=headers)`
  } else {
    pythonCode += `

response = requests.get(url, params=querystring)`
  }

  pythonCode += `

print(response.${pythonResponseBody(restOptions.embed)})`

  return pythonCode
}

/**
 * Generate Ruby code using net/http library
 * @param {string} url - Target URL
 * @param {Object} options - Additional options (non-flattened)
 * @returns {string} Ruby code string
 */
const generateRubyCode = (url, options = {}) => {
  // Extract apiKey for special handling
  const { apiKey, ...restOptions } = options

  // Flatten nested objects
  const flattenedOptions = flattenObject(restOptions)

  // Build all query parameters
  const allParams = {
    url,
    ...flattenedOptions
  }

  const paramsEntries = Object.entries(allParams)
    .map(([key, value]) => {
      const name = IDENTIFIER.test(key) ? key : toRubyString(key)
      return `  ${name}: ${toRubyString(value)}`
    })
    .join(',\n')

  // Build the Ruby code
  let rubyCode = `require 'uri'
require 'net/http'

base_url = "${getApiUrl(apiKey)}/"

params = {
${paramsEntries}
}

uri = URI(base_url)
uri.query = URI.encode_www_form(params)

http = Net::HTTP.new(uri.host, uri.port)
http.use_ssl = true

request = Net::HTTP::Get.new(uri)`

  // Add API key header if present
  if (apiKey) {
    rubyCode += `
request['x-api-key'] = "${apiKey}"`
  }

  rubyCode += `
response = http.request(request)

puts response.body`

  return rubyCode
}

/**
 * Generate PHP code using cURL
 * @param {string} url - Target URL
 * @param {Object} options - Additional options (non-flattened)
 * @returns {string} PHP code string
 */
const generatePhpCode = (url, options = {}) => {
  // Extract apiKey for special handling
  const { apiKey, ...restOptions } = options

  // Flatten nested objects
  const flattenedOptions = flattenObject(restOptions)

  // Build all query parameters
  const allParams = {
    url,
    ...flattenedOptions
  }

  const paramsEntries = Object.entries(allParams)
    .map(([key, value]) => {
      return `    ${toQuotedString(key)} => ${toQuotedString(value)}`
    })
    .join(',\n')

  // Build the PHP code
  let phpCode = `<?php

$baseUrl = "${getApiUrl(apiKey)}/";

$params = [
${paramsEntries}
];

$query = http_build_query($params);
$url = $baseUrl . '?' . $query;

$curl = curl_init();

curl_setopt_array($curl, [
    CURLOPT_URL => $url,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_ENCODING => "",
    CURLOPT_MAXREDIRS => 10,
    CURLOPT_TIMEOUT => 30,
    CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
    CURLOPT_CUSTOMREQUEST => "GET"`

  // Add API key header if present
  if (apiKey) {
    phpCode += `,
    CURLOPT_HTTPHEADER => [
        "x-api-key: ${apiKey}"
    ]`
  }

  phpCode += `
]);

$response = curl_exec($curl);
$err = curl_error($curl);

curl_close($curl);

if ($err) {
    echo "cURL Error #: " . $err;
} else {
    echo $response;
}`

  return phpCode
}

/**
 * Generate Golang code with individual query parameters
 * @param {string} url - Target URL
 * @param {Object} options - Additional options (non-flattened)
 * @returns {string} Golang code string
 */
const generateGolangCode = (url, options = {}) => {
  // Extract apiKey for special handling
  const { apiKey, ...restOptions } = options

  // Flatten nested objects
  const flattenedOptions = flattenObject(restOptions)

  // Build all query parameters
  const allParams = {
    url,
    ...flattenedOptions
  }

  const variables = []
  const paramLines = Object.entries(allParams).map(([key, value]) => {
    const goString = toGoString(value)
    if (!goString.startsWith('`') || !IDENTIFIER.test(key)) {
      return `    q.Set(${toGoString(key)}, ${goString})`
    }
    const name = key === 'function' ? 'fn' : `${key}Param`
    variables.push(`    ${name} := ${goString}`)
    return `    q.Set("${key}", ${name})`
  })

  const variableSection =
    variables.length > 0 ? `\n${variables.join('\n')}\n` : ''
  const apiKeyHeader = apiKey
    ? `\n\n    req.Header.Set("x-api-key", "${apiKey}")`
    : ''

  return `package main

import (
    "fmt"
    "net/http"
    "net/url"
    "io"
)

func main() {
    baseURL := "${getApiUrl(apiKey)}"

    u, err := url.Parse(baseURL)
    if err != nil {
        panic(err)
    }${variableSection}
    q := u.Query()
${paramLines.join('\n')}
    u.RawQuery = q.Encode()

    req, err := http.NewRequest("GET", u.String(), nil)
    if err != nil {
        panic(err)
    }${apiKeyHeader}

    client := &http.Client{}
    resp, err := client.Do(req)
    if err != nil {
        panic(err)
    }
    defer resp.Body.Close()

    body, err := io.ReadAll(resp.Body)
    if err != nil {
        panic(err)
    }

    fmt.Println(string(body))
}`
}

const flattenObject = (obj, prefix = '') =>
  Object.entries(obj).reduce((flattened, [key, value]) => {
    if (value === null || value === undefined) return flattened
    const name = prefix ? `${prefix}.${key}` : key
    return Object.assign(
      flattened,
      typeof value === 'object' ? flattenObject(value, name) : { [name]: value }
    )
  }, {})

const IDENTIFIER = /^[a-z_]\w*$/i

const toPythonString = value => {
  const string = String(value)
  const isReadableInTripleQuotes =
    /["'\n]/.test(string) && !/[\\\r\0]|'''|'$/.test(string)
  return isReadableInTripleQuotes ? `'''${string}'''` : JSON.stringify(string)
}

const pythonResponseBody = embed => {
  if (!embed) return 'json()'
  return String(embed).endsWith('.url') ? 'content' : 'text'
}

const toQuotedString = value => {
  const string = String(value)
  return /["\\#$]/.test(string)
    ? `'${string.replace(/[\\']/g, '\\$&')}'`
    : `"${string}"`
}

const toRubyString = value => {
  const string = String(value)
  return string.includes('\r')
    ? JSON.stringify(string).replaceAll('#', '\\#')
    : toQuotedString(string)
}

const toGoString = value => {
  const string = String(value)
  return /["\\\n]/.test(string) && !/[`\r\0\uFEFF]/.test(string)
    ? `\`${string}\``
    : JSON.stringify(string).replaceAll('\uFEFF', '\\uFEFF')
}

const toShellEscape = character =>
  `'$'\\x${character.charCodeAt().toString(16).padStart(2, '0')}''`

const toShellArgument = value =>
  /^[\w%:@./-]+$/.test(value)
    ? value
    : `'${value
      .replaceAll("'", "'\"'\"'")
      .replace(/(?![\n\x80-\x9f])\p{Cc}/gu, toShellEscape)}'`

const encodeQueryPart = string =>
  encodeURIComponent(string).replaceAll('!', '%21')

const toCurlValue = value => {
  const string = String(value)
  return /[^\w\-.~:/,@()?=]/.test(string) ? encodeQueryPart(string) : string
}

const CLI_CONTENT_NESTED_FLAGS = {
  markdown: ['chunk.tokens', 'chunk.overlap']
}

const toCliContent = method => ({
  prefix: `data.${method}`,
  defaults: { [`data.${method}.attr`]: method },
  flags: new Set([
    ...CONTENT_METHOD_OPTIONS[method],
    ...(CLI_CONTENT_NESTED_FLAGS[method] ?? [])
  ])
})

const toCliCollection = method => ({
  prefix: `data.${method}`,
  defaults: flattenObject(COLLECTION_METHODS[method], `data.${method}`),
  flags: new Set([...CONTENT_OPTIONS, 'attr'])
})

const CLI_PRODUCTS = {
  screenshot: {
    prefix: 'screenshot',
    flags: new Set([
      'fullPage',
      'type',
      'overlay',
      'element',
      'omitBackground',
      'optimizeForSpeed',
      'codeScheme',
      'animated',
      'palette',
      'quality'
    ])
  },
  pdf: {
    prefix: 'pdf',
    flags: new Set([
      'format',
      'margin',
      'scale',
      'landscape',
      'pageRanges',
      'width',
      'height',
      'printBackground'
    ])
  },
  embed: { prefix: 'iframe', flags: new Set(['maxWidth', 'maxHeight']) },
  video: { prefix: 'video', flags: new Set() },
  audio: { prefix: 'audio', flags: new Set() },
  technologies: {
    prefix: 'insights.technologies',
    defaults: { 'insights.lighthouse': false },
    flags: new Set()
  },
  lighthouse: {
    prefix: 'insights.lighthouse',
    defaults: { 'insights.technologies': false },
    flags: new Set(['onlyCategories', 'onlyAudits', 'skipAudits', 'output'])
  },
  markdown: toCliContent('markdown'),
  html: toCliContent('html'),
  text: toCliContent('text'),
  emails: toCliCollection('emails'),
  links: toCliCollection('links'),
  images: toCliCollection('images')
}

const toCliProductFlags = ({ prefix, defaults = {}, flags }, params) => {
  const isOwn = name => name === prefix || name.startsWith(`${prefix}.`)
  if (!Object.keys(params).some(isOwn)) return
  if (!Object.keys(defaults).every(name => name in params)) return

  const productFlags = {}
  for (const [name, value] of Object.entries(params)) {
    const flag = name.slice(prefix.length + 1)
    if (defaults[name] === value || (name === prefix && value === true)) {
      continue
    }
    if (isOwn(name) && flags.has(flag)) productFlags[flag] = value
    else if (isOwn(name) || flags.has(name)) return
    else productFlags[name] = value
  }
  return productFlags
}

const CLI_OUTPUT_OPTIONS = [
  'screenshot',
  'pdf',
  'video',
  'audio',
  'iframe',
  'insights',
  'data',
  'function',
  'palette',
  'filter'
]

const joinExcludeList = rule =>
  Array.isArray(rule.exclude)
    ? { ...rule, exclude: rule.exclude.join(',') }
    : rule

const toCliParams = (method, options) => {
  if (!CONTENT_METHODS.includes(method)) return flattenObject(options)
  const { data, ...shared } = options
  return flattenObject({
    ...shared,
    data: { [method]: joinExcludeList(data[method]) }
  })
}

const toCliCommand = options => {
  const apiFlags = { flags: flattenObject(options) }
  const { meta = false, ...rest } = options
  if (meta !== false) return apiFlags
  if (CLI_OUTPUT_OPTIONS.filter(name => rest[name]).length > 1) return apiFlags

  const calls = translateToSdkCalls(rest)
  if (calls.length !== 1) return apiFlags

  const [{ method }] = calls
  if (method === 'extract') {
    const { data, ...shared } = rest
    return { method, data, flags: flattenObject(shared) }
  }

  const params = toCliParams(method, rest)
  if (CONTENT_METHODS.includes(method) && params.embed === method) {
    delete params.embed
  }
  const flags =
    CLI_PRODUCTS[method] && toCliProductFlags(CLI_PRODUCTS[method], params)
  return flags ? { method, flags } : apiFlags
}

const CLI_RESERVED_FLAG =
  /^(?:|-.*|no-.*|http\.header\..*|.*=.*|_|H|api-key|data|embed|endpoint|file|header|help|html|markdown|stream|trace|trace-full)$/s

const CLI_STRING_OPTION = /^(?:api-key|data|email|endpoint|file|header|plan)$/

const isSentByCli = ([name, value]) => {
  if (CLI_RESERVED_FLAG.test(name)) return false
  if (CLI_STRING_OPTION.test(name)) return true
  const string = String(value)
  const number = Number(string)
  return !Number.isFinite(number) || String(number) === string
}

const toCliFlag = ([name, value]) => {
  if (value === true) {
    return CLI_STRING_OPTION.test(name) ? [`--${name}`, 'true'] : [`--${name}`]
  }
  const string = String(value)
  return string.startsWith('-')
    ? [`--${name}=${string}`]
    : [`--${name}`, string]
}

const generateCliCommand = (url, { apiKey, ...options }) => {
  const { method, data, flags } = toCliCommand(expandFormatShorthands(options))
  const entries = Object.entries(flags)
  if (!entries.every(isSentByCli)) return

  const args = [
    method,
    url,
    ...(data ? toCliFlag(['data', JSON.stringify(data)]) : []),
    ...entries.flatMap(toCliFlag),
    ...(apiKey ? toCliFlag(['api-key', apiKey]) : [])
  ].filter(Boolean)
  if (args.some(arg => arg.includes('\0'))) return

  return ['microlink', ...args.map(toShellArgument)].join(' ')
}

/**
 * Generate curl command
 * @param {string} url - Target URL
 * @param {Object} options - Additional options
 * @returns {string} Curl command string
 */
const generateCurlCommand = (url, options = {}) => {
  // Extract apiKey for special handling
  const { apiKey, ...restOptions } = options

  // Flatten nested objects
  const flattenedOptions = flattenObject(restOptions)

  // Build all query parameters
  const allParams = {
    url,
    ...flattenedOptions
  }

  // Build the curl command with proper formatting
  const parts = [`curl -G "${getApiUrl(apiKey)}"`]

  // Add API key header if present
  if (apiKey) {
    parts.push(`  -H "x-api-key: ${apiKey}"`)
  }

  // Add each parameter as separate -d option
  Object.entries(allParams).forEach(([key, value]) => {
    parts.push(`  -d "${encodeQueryPart(key)}=${toCurlValue(value)}"`)
  })

  // Join with line continuation if we have multiple parts
  if (parts.length > 1) {
    return parts.join(' \\\n')
  } else {
    // Simple case - just the URL with no params
    return `curl "${getApiUrl(apiKey)}?url=${encodeURIComponent(url)}"`
  }
}

export default mqlCode
