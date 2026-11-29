import { escText } from 'helpers/link-card'

const CLOSE_ICON_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'

const SEGMENT_HTML = {
  text: escText,
  action: text => `<span data-action-tag>${escText(text)}</span>`,
  url: text =>
    '<span data-url-tag contenteditable="false">' +
    escText(text) +
    '<span data-url-action role="button" tabindex="-1" aria-label="Remove URL">' +
    CLOSE_ICON_SVG +
    '</span>' +
    '</span>'
}

export const composerHtml = (segments, { caret }) =>
  segments.map(({ type, text }) => SEGMENT_HTML[type](text)).join('') +
  (caret ? '<span data-caret aria-hidden="true"></span>' : '')

export const brandVars = brand => ({
  ...(brand && { '--brand-icon': `url("${brand.icon}")` }),
  ...(brand?.tint && {
    '--brand-color': brand.tint.color,
    '--brand-background': brand.tint.background,
    '--brand-border': brand.tint.border
  })
})
