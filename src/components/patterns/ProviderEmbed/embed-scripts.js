import { escAttr } from 'helpers/link-card'

export const serializeEmbedScripts = scripts => {
  if (!Array.isArray(scripts) || scripts.length === 0) return ''
  return scripts
    .flatMap(script => {
      if (!script || !script.src) return []
      const { src, async, charset } = script
      const attrs = [`src="${escAttr(src)}"`]
      if (async) attrs.push('async')
      if (charset) attrs.push(`charset="${escAttr(charset)}"`)
      return `<script ${attrs.join(' ')}></script>`
    })
    .join('')
}
