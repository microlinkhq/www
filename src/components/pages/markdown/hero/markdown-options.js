export const MARKDOWN_TOGGLES = [
  { name: 'toc', label: 'Table of contents', defaultValue: true },
  { name: 'images', label: 'Images', defaultValue: true },
  { name: 'links', label: 'Link URLs', defaultValue: true },
  { name: 'chunk', label: 'Chunks', defaultValue: false }
]

export const DEFAULT_MARKDOWN_TOGGLES = Object.fromEntries(
  MARKDOWN_TOGGLES.map(({ name, defaultValue }) => [name, defaultValue])
)

export const isToggleDisabled = (name, options) =>
  name === 'toc' && options.chunk === true

export const isToggleChecked = (name, options) =>
  !isToggleDisabled(name, options) && options[name]

const changedToggles = options =>
  MARKDOWN_TOGGLES.filter(
    ({ name, defaultValue }) =>
      options?.[name] !== undefined &&
      options[name] !== defaultValue &&
      !isToggleDisabled(name, options)
  ).map(({ name }) => [name, options[name]])

export const markdownParameter = options => {
  const changed = changedToggles(options)
  return changed.length === 0 ? true : Object.fromEntries(changed)
}

export const markdownQueryFlags = options => {
  const changed = changedToggles(options)
  return changed.length === 0
    ? 'markdown'
    : changed.map(([name, value]) => `markdown.${name}=${value}`).join('&')
}

const chunkHeader = ({ tokens }, index, total) =>
  `<!-- chunk ${index + 1} of ${total} · ${tokens} tokens -->`

export const markdownText = markdown => {
  if (typeof markdown === 'string') return markdown
  if (Array.isArray(markdown)) {
    return markdown
      .map(
        (chunk, index) =>
          `${chunkHeader(chunk, index, markdown.length)}\n\n${chunk.text}`
      )
      .join('\n\n')
  }
  return JSON.stringify(markdown)
}
