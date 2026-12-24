import { serializeEmbedScripts } from 'components/patterns/ProviderEmbed/embed-scripts'
import { buildCardHtml } from 'helpers/link-card'

const compactHtml = html =>
  String(html || '')
    .replace(/\n+/g, '')
    .replace(/>\s+</g, '><')
    .replace(/ {2,}/g, ' ')
    .trim()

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
        `${data.iframe.html}${serializeEmbedScripts(iframeScripts)}`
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
