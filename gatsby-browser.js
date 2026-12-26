const { navigate } = require('gatsby')
const { recordAttribution } = require('./src/helpers/attribution')
const { registerWebMcpTools } = require('./src/helpers/webmcp')
const { clearStoredApiKey } = require('./src/helpers/clear-stored-api-key')
const { PASTED_LINK_KEYS, withoutPastedLinks } = require('./src/helpers/gtag')
const { withPageDates } = require('./src/components/elements/Meta/page-dates')

exports.wrapRootElement = withPageDates

exports.onClientEntry = () => {
  window.process = { cwd: () => '/' }
  clearStoredApiKey(window)
  recordAttribution()
  registerWebMcpTools({
    document,
    navigator,
    fetch: (...args) => window.fetch(...args),
    navigate
  })
}

exports.onRouteUpdate = ({ location, prevLocation }) => {
  if (prevLocation && typeof window.gtag === 'function') {
    const page = new URL(withoutPastedLinks(location.href, PASTED_LINK_KEYS))
    window.gtag('set', { page_location: page.href })
    window.gtag('event', 'page_view', {
      page_path: page.pathname + page.search + page.hash
    })
  }
}
