import recorded from './alone-replies.json'
import { replyNotes } from './reply-notes'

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

const fetchedReply = host =>
  `Here is what I could read from ${host}. My fetch tool returns the page as text, so anything that needs a real browser to load is missing.`

const unrecorded = D =>
  BROWSER_TASKS.includes(D.vertical)
    ? { steps: [], reply: [NO_BROWSER_REPLY] }
    : {
        steps: [
          { tool: 'fetch', target: hostOf(D.fullUrl), status: null, count: 1 }
        ],
        reply: [[...replyNotes(D), fetchedReply(hostOf(D.fullUrl))].join(' ')]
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
