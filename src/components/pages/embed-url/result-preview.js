import { buildCardHtml, escAttr } from 'helpers/link-card'

const compactHtml = html =>
  String(html || '')
    .replace(/\n+/g, '')
    .replace(/>\s+</g, '><')
    .replace(/ {2,}/g, ' ')
    .trim()

export const serializeIframeScripts = scripts => {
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

export const getResultPreview = ({ data, config, useCard, editOverrides }) => {
  const apiHasIframe = Boolean(data.iframe?.html)
  const showCard = useCard || !apiHasIframe
  const iframeScripts = data.iframe?.scripts

  if (!showCard) {
    return {
      apiHasIframe,
      showCard,
      iframeScripts,
      previewHtml: compactHtml(data.iframe.html),
      copyHtml: compactHtml(
        `${data.iframe.html}${serializeIframeScripts(iframeScripts)}`
      )
    }
  }

  const effectiveData =
    Object.keys(editOverrides).length > 0 ? { ...data, ...editOverrides } : data

  return {
    apiHasIframe,
    showCard,
    iframeScripts,
    previewHtml: compactHtml(
      buildCardHtml(effectiveData, config, { instrument: true })
    ),
    copyHtml: compactHtml(buildCardHtml(effectiveData, config))
  }
}
