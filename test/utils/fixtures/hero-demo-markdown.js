import heroDemoRequests from '../../../src/components/pages/home/hero-demo-requests'
import microlink from '../../../src/helpers/microlink'

const { DEMO_URLS, INITIAL_VERTICAL, REQUEST_OPTS } = heroDemoRequests

const url = DEMO_URLS[INITIAL_VERTICAL]

export default {
  apiUrl: microlink.apiUrl(url, REQUEST_OPTS[INITIAL_VERTICAL]),
  body: { status: 'success', data: { url, markdown: 'Saved markdown' } },
  headers: { 'x-response-time': '70ms', 'server-timing': 'total;dur=70' }
}
