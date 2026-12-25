import { frameMarkup } from 'components/patterns/ProviderEmbed/frame-markup'
import { buildCardHtml } from 'helpers/link-card'

const compactHtml = html =>
  String(html || '')
    .replace(/\n+/g, '')
    .replace(/>\s+</g, '><')
    .replace(/ {2,}/g, ' ')
    .trim()

export const getResultPreview = ({
  data,
  config,
  useCard,
  editOverrides,
  frameHeight
}) => {
  const apiHasIframe = Boolean(data.iframe?.html)
  const showCard = useCard || !apiHasIframe
  const iframeScripts = data.iframe?.scripts

  if (!showCard) {
    const previewHtml = compactHtml(data.iframe.html)
    return {
      apiHasIframe,
      showCard,
      iframeScripts,
      previewHtml,
      copyHtml: frameMarkup({
        html: previewHtml,
        scripts: iframeScripts,
        height: frameHeight
      })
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
