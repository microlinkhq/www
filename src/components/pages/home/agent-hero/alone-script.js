import recorded from './alone-replies.json'

const BROWSER_TASKS = ['screenshot', 'animated', 'pdf', 'lighthouse']

const NO_BROWSER_REPLY =
  'I can’t do that here. My tools only let me search the web and fetch a page’s text, so I can’t load the page in a browser.'

export const hostOf = url => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export const replyKey = prompt =>
  prompt.trim().toLowerCase().replace(/\/+$/, '')

const unrecorded = ({ vertical, fullUrl }) =>
  BROWSER_TASKS.includes(vertical)
    ? { steps: [], reply: [NO_BROWSER_REPLY] }
    : {
        steps: [
          { tool: 'fetch', target: hostOf(fullUrl), status: null, count: 1 }
        ],
        reply: [
        `Here is what I could read from ${hostOf(
          fullUrl
        )}. My fetch tool returns the page as text, so anything that needs a real browser to load is missing.`
        ]
      }

export const RECORDING = { model: recorded.model, date: recorded.recorded }

export const aloneScript = (D, asked) => {
  const key = replyKey(asked)
  const reply = Object.hasOwn(recorded.replies, key)
    ? recorded.replies[key]
    : null
  return reply
    ? { ...reply, recorded: true }
    : { ...unrecorded(D), recorded: false }
}
