import { parseFacebookWidget } from './facebook-frame'
import { parseProviderFrame } from './provider-frame'

const hasScripts = scripts => Array.isArray(scripts) && scripts.length > 0

export const playerOf = (markup, scripts) =>
  parseFacebookWidget(markup) ??
  (hasScripts(scripts) ? null : parseProviderFrame(markup))
