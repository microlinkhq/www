import { CONNECT_INSTRUCTIONS } from './agent-setup'

export const AGENT_TASK = {
  screenshot: 'capture a screenshot of',
  animated: 'record an animated screenshot of',
  preview: 'generate a link preview for',
  embed: 'return an embeddable rich card for',
  markdown: 'extract the content as markdown from',
  html: 'get the rendered HTML of',
  text: 'extract the readable text from',
  metadata: 'extract the metadata from',
  lighthouse: 'run a Lighthouse performance audit on',
  technologies: 'detect the technologies used by',
  extract: 'extract the product title, price, rating and image from',
  sitemap: 'list every URL, with its last update, in the sitemap at',
  function: 'run a custom function against',
  pdf: 'generate a PDF of',
  logo: 'fetch the logo of',
  brand: 'get the logo, colors, fonts and design system of',
  video: 'extract the video from',
  audio: 'extract the audio from'
}

export const agentPromptFor = task =>
  `Using the Microlink MCP server, ${task}.\n\nIf your agent doesn't have it yet, ${CONNECT_INSTRUCTIONS}`

export const agentUrlPrompt = (product, url) =>
  agentPromptFor(
    `${AGENT_TASK[product]} ${url} and return the structured result`
  )
