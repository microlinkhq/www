import { usesApiKey } from './needs-api-key'

const API_KEY_VARIABLE = 'MICROLINK_API_KEY'

const MICROLINK_FREE_API_URL = 'https://api.microlink.io'
const MICROLINK_PRO_API_URL = 'https://pro.microlink.io'

const getApiUrl = keyed =>
  keyed ? MICROLINK_PRO_API_URL : MICROLINK_FREE_API_URL

export const mqlCode = (url, options = {}) => {
  if (!url || typeof url !== 'string') {
    throw new Error('URL parameter is required and must be a string')
  }

  const sdkOptions = withEmptyChunksEnabled(withEmptyProductsEnabled(options))
  const { binding, sdkMethod, ...publicOptions } = sdkOptions

  const cliCommand = generateCliCommand(url, publicOptions)
  const { apiKey, ...query } = publicOptions
  const params = { url, ...flattenObject(query) }
  const request = { keyed: usesApiKey({ url, ...publicOptions }), params }

  const codeSnippets = {
    ...(cliCommand && { CLI: cliCommand }),
    cURL: generateCurlCommand(request),
    JavaScript: generateJavaScriptCode(url, sdkOptions),
    Python: generatePythonCode(request),
    Ruby: generateRubyCode(request),
    PHP: generatePhpCode(request),
    Golang: generateGolangCode(request)
  }

  return codeSnippets
}

export const sdkPreamble = keyed => `import createClient from 'microlink.io'

const microlink = createClient(${
  keyed ? `{ apiKey: process.env.${API_KEY_VARIABLE} }` : ''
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

const PRODUCTS_ENABLED_WHEN_EMPTY = ['brand', 'sitemap']

const withEmptyProductsEnabled = options => ({
  ...options,
  ...Object.fromEntries(
    PRODUCTS_ENABLED_WHEN_EMPTY.filter(name =>
      isEmptyOptionObject(options[name])
    ).map(name => [name, true])
  )
})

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
  phones: { selector: 'body', type: 'phone' },
  links: { selectorAll: 'a', attr: 'href', type: 'url' },
  images: { selectorAll: 'img', attr: 'src', type: 'url' }
}

const COLLECTION_OPTIONS = [...CONTENT_OPTIONS, 'attr']

const METHOD_OPTIONS = {
  ...CONTENT_METHOD_OPTIONS,
  emails: COLLECTION_OPTIONS,
  phones: [...COLLECTION_OPTIONS, 'country'],
  links: COLLECTION_OPTIONS,
  images: COLLECTION_OPTIONS,
  screenshot: [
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
  ],
  pdf: [
    'format',
    'margin',
    'scale',
    'landscape',
    'pageRanges',
    'width',
    'height',
    'printBackground',
    'displayHeaderFooter',
    'headerTemplate',
    'footerTemplate',
    'preferCSSPageSize'
  ],
  brand: ['logo', 'colors', 'typography', 'layout', 'components'],
  sitemap: ['include', 'exclude', 'subdomains', 'limit'],
  embed: ['maxWidth', 'maxHeight'],
  video: [],
  audio: [],
  technologies: [],
  lighthouse: ['onlyCategories', 'onlyAudits', 'skipAudits', 'output']
}

const isMethodOption = (method, name) =>
  METHOD_OPTIONS[method].includes(name.split('.')[0])

const takesAnyOf = (method, options) =>
  Object.keys(options).some(name => isMethodOption(method, name))

const takesAllOf = (method, options) =>
  Object.keys(options).every(name => isMethodOption(method, name))

const toOwnOptions = value => (value === true ? {} : value)

const contentMethodOf = data => {
  const keys = Object.keys(data)
  if (keys.length !== 1 || !CONTENT_METHODS.includes(keys[0])) return null
  const [method] = keys
  const rule = data[method]
  const isConversion =
    isOptionObject(rule) &&
    rule.attr === method &&
    Object.keys(rule).every(
      key => key === 'attr' || CONTENT_METHOD_OPTIONS[method].includes(key)
    )
  return isConversion ? method : null
}

const withCountryAsOption = rule => {
  if (!Array.isArray(rule.type)) return rule
  const [type, options, ...others] = rule.type
  if (type !== 'phone' || others.length > 0) return rule
  const { country, ...unsupported } = options ?? {}
  return isEmptyOptionObject(unsupported) ? { ...rule, type, country } : rule
}

const sendsSameRule = (rule, defaults) =>
  withCountryAsOption(rule).type === defaults.type &&
  Object.keys(defaults).every(key => key in rule) &&
  Object.keys(rule).every(key => COLLECTION_OPTIONS.includes(key))

const collectionMethodOf = data => {
  const keys = Object.keys(data)
  if (keys.length !== 1) return null
  const method = keys[0]
  const rule = data[method]
  if (!Object.hasOwn(COLLECTION_METHODS, method) || !isOptionObject(rule)) {
    return null
  }
  return sendsSameRule(rule, COLLECTION_METHODS[method]) ? method : null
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

const getFilterFields = filter => {
  if (typeof filter !== 'string') return []
  return toFieldNames(
    filter
      .split(',')
      .map(field => field.trim())
      .filter(field => field && field !== 'insights')
  )
}

const getMetaFields = meta =>
  isOptionObject(meta)
    ? toFieldNames(Object.keys(meta).filter(key => meta[key]))
    : []

const NAMES_WITHOUT_VARIABLE = new Set(
  (
    'arguments await break case catch class const continue createClient debugger ' +
    'default delete do else enum eval export extends false finally for function if ' +
    'implements import in instanceof interface let microlink new null package ' +
    'private protected public return static super switch this throw true try ' +
    'typeof var void while with yield'
  ).split(' ')
)

const canNameVariable = name =>
  IDENTIFIER.test(name) && !NAMES_WITHOUT_VARIABLE.has(name)

export const toFieldsBinding = names =>
  names.every(canNameVariable) ? `{ ${names.join(', ')} }` : 'data'

const getExtractFields = ({ data, embed, filter, meta }) => {
  const filterFields = getFilterFields(filter)
  if (filterFields.length > 0) return filterFields
  if (embed) return toFieldNames([embed])
  return [...new Set([...Object.keys(data), ...getMetaFields(meta)])]
}

const DATA_PRODUCTS = [
  'screenshot',
  'pdf',
  'video',
  'audio',
  'insights',
  'iframe',
  'data',
  'function',
  'brand',
  'network',
  'sitemap'
]

const DATA_PRODUCTS_WITH_METHOD = ['screenshot', 'pdf', 'video', 'audio']

const soleProductOf = options => {
  const products = DATA_PRODUCTS.filter(name => options[name])
  if (products.length === 1) return products[0]
}

const combinesIntoMetadata = options =>
  Boolean(
    options.brand ||
      ((options.network || options.sitemap) && !isFunctionRequest(options))
  )

const INSIGHT_BINDINGS = { technologies: 'technologies', lighthouse: 'report' }

const INSIGHT_METHODS = Object.keys(INSIGHT_BINDINGS)

const PRODUCTS_THAT_TAKE_META = ['data', 'function']

const insightsByMethod = insights => {
  if (insights === true || isEmptyOptionObject(insights)) {
    return INSIGHT_METHODS.map(method => [method, true])
  }
  const entries = Object.entries(insights ?? {})
  return entries.every(([name]) => INSIGHT_METHODS.includes(name))
    ? entries.filter(([, value]) => value)
    : []
}

const methodsSendSameOptions = ({ insights, ...options }) =>
  [
    ['screenshot', options.screenshot],
    ['pdf', options.pdf],
    ['brand', options.brand],
    ['sitemap', options.sitemap],
    ['embed', options.iframe],
    ['video', options.video],
    ['audio', options.audio],
    ...insightsByMethod(insights)
  ]
    .filter(([, value]) => value)
    .every(
      ([method, value]) =>
        takesAllOf(method, toOwnOptions(value)) && !takesAnyOf(method, options)
    )

const readsWholeCrawl = ({ crawl }) => isOptionObject(crawl) && !crawl.cursor

const toCrawlCall = ({ crawl, ...shared }) => ({
  method: 'crawl',
  binding: shared.detach?.webhook ? undefined : '{ pages }',
  opts: { ...crawl, ...shared }
})

const translateToSdkCalls = ({ sdkMethod, ...options }) => {
  const { apiKey, meta, filter, embed, ...rest } = options

  if (rest.headers !== null && typeof rest.headers === 'object') {
    rest.headers = toForwardedHeaders(rest.headers)
  }

  const selectsMeta = isOptionObject(meta) && !isEmptyOptionObject(meta)
  const withMeta = opts => (meta ? { meta, ...opts } : opts)

  const sendsMeta =
    meta === false || isOptionObject(meta) || (meta === true && rest.sitemap)

  const metadataCall = {
    method: 'metadata',
    binding: 'data',
    opts: sendsMeta ? { meta, ...rest } : rest
  }

  if (readsWholeCrawl(rest)) return [toCrawlCall(metadataCall.opts)]

  if (sdkMethod === 'metadata' || rest.crawl || !methodsSendSameOptions(rest)) {
    return [metadataCall]
  }

  if (selectsMeta && !PRODUCTS_THAT_TAKE_META.includes(soleProductOf(rest))) {
    return [metadataCall]
  }

  if (!meta && soleProductOf(rest) === 'sitemap') {
    const { sitemap, ...shared } = rest
    return [
      {
        method: 'sitemap',
        binding: '{ pages, total }',
        opts: { ...toOwnOptions(sitemap), ...shared }
      }
    ]
  }

  const soleProduct = meta === false ? soleProductOf(rest) : undefined

  if (soleProduct === 'brand') {
    const { brand, ...shared } = rest
    return [
      {
        method: 'brand',
        binding: 'brand',
        opts: { ...toOwnOptions(brand), ...shared }
      }
    ]
  }

  if (soleProduct === 'network') {
    const { network, ...shared } = rest
    return [
      { method: 'network', binding: 'responses', input: network, opts: shared }
    ]
  }

  if (combinesIntoMetadata(rest)) return [metadataCall]

  if (rest.screenshot && rest.pdf) {
    const { screenshot, pdf, ...shared } = rest
    const screenshotCall = {
      method: 'screenshot',
      binding: 'screenshot',
      opts: { ...toOwnOptions(screenshot), ...shared }
    }
    const pdfCall = {
      method: 'pdf',
      binding: 'pdf',
      opts: { ...toOwnOptions(pdf), ...shared }
    }
    const keys = Object.keys(rest)
    return keys.indexOf('pdf') < keys.indexOf('screenshot')
      ? [pdfCall, screenshotCall]
      : [screenshotCall, pdfCall]
  }

  const product = DATA_PRODUCTS_WITH_METHOD.find(name => rest[name])
  if (product) {
    const { [product]: value, ...shared } = rest
    return [
      {
        method: product,
        binding: 'data',
        opts: { ...toOwnOptions(value), ...shared }
      }
    ]
  }

  const insightMethods = insightsByMethod(rest.insights)
  if (insightMethods.length > 0) {
    const { insights, ...shared } = rest
    return insightMethods.map(([method, value]) => ({
      method,
      binding: INSIGHT_BINDINGS[method],
      opts: { ...toOwnOptions(value), ...shared }
    }))
  }

  if (rest.iframe) {
    const { iframe, palette, ...shared } = rest
    const calls = [
      {
        method: 'embed',
        binding: '{ html }',
        opts: { ...toOwnOptions(iframe), ...shared }
      }
    ]
    if (palette) {
      calls.push({
        method: 'metadata',
        binding: '{ image, logo }',
        opts: { palette, ...shared }
      })
    }
    return calls
  }

  if (rest.data) {
    const { data, ...shared } = rest
    const content = contentMethodOf(data)
    if (content && !selectsMeta && !takesAnyOf(content, shared)) {
      const { attr, ...contentOptions } = data[content]
      return [
        {
          method: content,
          binding: content,
          opts: { ...contentOptions, ...shared }
        }
      ]
    }
    const collection = collectionMethodOf(data)
    if (collection && !selectsMeta && !takesAnyOf(collection, shared)) {
      const extras = collectionExtras(
        withCountryAsOption(data[collection]),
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
    const names = getExtractFields({ data, embed, filter, meta })
    return [
      {
        method: 'extract',
        binding: toFieldsBinding(names),
        input: data,
        opts: withMeta(shared)
      }
    ]
  }

  if (typeof rest.function === 'string') {
    const { function: fn, binding, ...shared } = rest
    return [
      {
        method: 'function',
        binding: binding || '{ value }',
        fn,
        opts: withMeta(shared)
      }
    ]
  }

  return [metadataCall]
}

const toJsUrl = url =>
  `'${String(url)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')}'`

const renderSdkCall = (url, { method, binding, fn, input, opts }) => {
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

  if (input !== undefined) {
    const args = [jsUrl, formatJavaScriptObject(input, 0)]
    if (hasOpts) args.push(formatJavaScriptObject(opts, 0))
    return `const ${binding} = await microlink.${method}(${args.join(', ')})`
  }

  const call = hasOpts
    ? `await microlink.${method}(${jsUrl}, ${formatJavaScriptObject(opts, 0)})`
    : `await microlink.${method}(${jsUrl})`
  if (!binding) return call
  const inline = `const ${binding} = ${call}`
  if (!hasOpts && inline.length > 80) return `const ${binding} =\n  ${call}`
  return inline
}

export const sdkCall = (url, options = {}) =>
  translateToSdkCalls(expandFormatShorthands(options))
    .map(call => renderSdkCall(url, call))
    .join('\n\n')

const generateJavaScriptCode = (url, options = {}) =>
  `${sdkPreamble(usesApiKey({ url, ...options }))}\n\n${sdkCall(url, options)}`

const NEEDS_JSON_ESCAPE = /[\\\n\r]/

const formatJavaScriptObject = (obj, indent = 0) => {
  if (obj === null) return 'null'
  if (obj === undefined) return 'undefined'
  if (typeof obj === 'string') {
    if (NEEDS_JSON_ESCAPE.test(obj)) return JSON.stringify(obj)
    if (obj.includes('"') && !obj.includes("'")) {
      return `'${obj}'`
    } else if (obj.includes('"')) {
      return `"${obj.replace(/"/g, '\\"')}"`
    } else {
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
      const needsQuotes = !/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)
      const formattedKey = needsQuotes ? JSON.stringify(key) : key
      const formattedValue = formatJavaScriptObject(value, indent + 2)
      return `${' '.repeat(indent + 2)}${formattedKey}: ${formattedValue}`
    })

    return `{\n${formattedEntries.join(',\n')}\n${' '.repeat(indent)}}`
  }

  return String(obj)
}

const generatePythonCode = ({ keyed, params }) => {
  const querystringEntries = Object.entries(params)
    .map(([key, value]) => {
      const formattedValue = toPythonString(value)
      return `    ${toPythonString(key)}: ${formattedValue}`
    })
    .join(',\n')

  let pythonCode = `${keyed ? 'import os\n' : ''}import requests

url = "${getApiUrl(keyed)}/"

querystring = {
${querystringEntries}
}`

  if (keyed) {
    pythonCode += `

headers = {
    "x-api-key": os.environ["${API_KEY_VARIABLE}"]
}

response = requests.get(url, params=querystring, headers=headers)`
  } else {
    pythonCode += `

response = requests.get(url, params=querystring)`
  }

  pythonCode += `

print(response.${pythonResponseBody(params.embed)})`

  return pythonCode
}

const generateRubyCode = ({ keyed, params }) => {
  const paramsEntries = Object.entries(params)
    .map(([key, value]) => {
      const name = IDENTIFIER.test(key) ? key : toRubyString(key)
      return `  ${name}: ${toRubyString(value)}`
    })
    .join(',\n')

  let rubyCode = `require 'uri'
require 'net/http'

base_url = "${getApiUrl(keyed)}/"

params = {
${paramsEntries}
}

uri = URI(base_url)
uri.query = URI.encode_www_form(params)

http = Net::HTTP.new(uri.host, uri.port)
http.use_ssl = true

request = Net::HTTP::Get.new(uri)`

  if (keyed) {
    rubyCode += `
request['x-api-key'] = ENV['${API_KEY_VARIABLE}']`
  }

  rubyCode += `
response = http.request(request)

puts response.body`

  return rubyCode
}

const generatePhpCode = ({ keyed, params }) => {
  const paramsEntries = Object.entries(params)
    .map(([key, value]) => {
      return `    ${toQuotedString(key)} => ${toQuotedString(value)}`
    })
    .join(',\n')

  let phpCode = `<?php

$baseUrl = "${getApiUrl(keyed)}/";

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

  if (keyed) {
    phpCode += `,
    CURLOPT_HTTPHEADER => [
        "x-api-key: " . getenv("${API_KEY_VARIABLE}")
    ]`
  }

  phpCode += `
]);

$response = curl_exec($curl);
$err = curl_error($curl);

if ($err) {
    echo "cURL Error #: " . $err;
} else {
    echo $response;
}`

  return phpCode
}

const generateGolangCode = ({ keyed, params }) => {
  const variables = []
  const paramLines = Object.entries(params).map(([key, value]) => {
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
  const apiKeyHeader = keyed
    ? `\n\n    req.Header.Set("x-api-key", os.Getenv("${API_KEY_VARIABLE}"))`
    : ''

  return `package main

import (
    "fmt"
    "net/http"
    "net/url"
    "io"${keyed ? '\n    "os"' : ''}
)

func main() {
    baseURL := "${getApiUrl(keyed)}"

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

export const flattenObject = (obj, prefix = '') =>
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
    ...METHOD_OPTIONS[method],
    ...(CLI_CONTENT_NESTED_FLAGS[method] ?? [])
  ])
})

const toCliCollection = method => ({
  prefix: `data.${method}`,
  defaults: flattenObject(COLLECTION_METHODS[method], `data.${method}`),
  flags: new Set(METHOD_OPTIONS[method])
})

const CLI_PRODUCTS = {
  screenshot: {
    prefix: 'screenshot',
    flags: new Set(METHOD_OPTIONS.screenshot)
  },
  pdf: {
    prefix: 'pdf',
    flags: new Set(METHOD_OPTIONS.pdf)
  },
  embed: { prefix: 'iframe', flags: new Set(METHOD_OPTIONS.embed) },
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
    flags: new Set(METHOD_OPTIONS.lighthouse)
  },
  markdown: toCliContent('markdown'),
  html: toCliContent('html'),
  text: toCliContent('text'),
  emails: toCliCollection('emails'),
  phones: toCliCollection('phones'),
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
    else if (isOwn(name)) return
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

const toCliPhonesParams = options => {
  const { country, ...rule } = withCountryAsOption(options.data.phones)
  const params = flattenObject({ ...options, data: { phones: rule } })
  return country == null
    ? params
    : { ...params, 'data.phones.country': country }
}

const toCliParams = (method, options) => {
  if (method === 'phones') return toCliPhonesParams(options)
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
  /^(?:|-.*|no-.*|http\.header\..*|.*=.*|_|H|api-key|data|detach|embed|endpoint|file|header|help|html|markdown|stream|trace|trace-full)$/s

const CLI_STRING_OPTION =
  /^(?:api-key|data|email|endpoint|exclude|file|from|header|include|network|plan|to)$/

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
  const entries = Object.entries(flags).flatMap(([name, value]) =>
    [value].flat().map(item => [name, item])
  )
  if (!entries.every(isSentByCli)) return

  const args = [
    method,
    url,
    ...(data ? toCliFlag(['data', JSON.stringify(data)]) : []),
    ...entries.flatMap(toCliFlag)
  ].filter(Boolean)
  if (args.some(arg => arg.includes('\0'))) return

  return ['microlink', ...args.map(toShellArgument)].join(' ')
}

const generateCurlCommand = ({ keyed, params }) => {
  const parts = [`curl -G "${getApiUrl(keyed)}"`]

  if (keyed) {
    parts.push(`  -H "x-api-key: $${API_KEY_VARIABLE}"`)
  }

  Object.entries(params).forEach(([key, value]) => {
    parts.push(`  -d "${encodeQueryPart(key)}=${toCurlValue(value)}"`)
  })

  return parts.join(' \\\n')
}

export default mqlCode
