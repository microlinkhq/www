import React from 'react'

import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import { FeatureTable, TableScroll } from 'components/elements/Table/Table'
import Faq from 'components/patterns/Faq/Faq'
import { SignupLink } from 'components/patterns/SignupLink'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { MCP_SERVER_URL, SETUP_PROMPT } from 'helpers/agent-setup'
import { SECTION_VERTICAL_SPACING, theme } from 'theme'

const MCP_CLIENTS = [
  ['https://claude.com/docs/connectors/custom/add-unlisted', 'Claude'],
  [
    'https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt',
    'ChatGPT'
  ],
  ['https://support.google.com/gemini/answer/17209137', 'Gemini'],
  ['https://www.meta.com/help/superintelligence/1687253048996149/', 'Muse'],
  ['https://docs.grok.com/grok/connectors', 'Grok'],
  [
    'https://www.perplexity.ai/help-center/en/articles/13915507-adding-custom-remote-connectors',
    'Perplexity'
  ],
  [
    'https://docs.mistral.ai/vibe/work/web/connectors/mcp-connectors',
    'Mistral'
  ],
  ['https://manus.im/docs/integrations/connectors', 'Manus'],
  ['https://hermesagent.com/docs/user-guide/features/mcp', 'Hermes'],
  ['https://docs.openclaw.ai/cli/mcp/registry', 'OpenClaw']
]

export const FAQ_ITEMS = [
  {
    question: 'What is Microlink MCP?',
    text: 'Microlink MCP is a Model Context Protocol server that connects AI agents to the Microlink API. It lets AI assistants like Claude and ChatGPT take screenshots, generate PDFs, convert pages to markdown, extract metadata, and scrape structured data from any website.',
    answer: (
      <>
        <div>
          Microlink MCP is a Model Context Protocol server that gives AI
          assistants direct access to the Microlink API. Claude, ChatGPT,
          Perplexity, and any other MCP-compatible client can take screenshots,
          generate PDFs, scrape structured data, convert pages to markdown, and
          extract metadata through natural language.
        </div>
        <div>
          MCP is an open standard for connecting AI applications to external
          tools. Microlink MCP implements that standard for browser and web-data
          capabilities. The{' '}
          <Link href='/blog/microlink-mcp-the-web-llm-ready'>
            Microlink MCP launch post
          </Link>{' '}
          introduces the server. See how to{' '}
          <Link href='/use-cases/industries/ai-agents'>
            give AI agents web access
          </Link>
          .
        </div>
      </>
    )
  },
  {
    question: 'How can I give an AI agent access to live web pages?',
    text: `Connect it to a hosted MCP server such as Microlink. Add ${MCP_SERVER_URL} to Claude, ChatGPT or any client that connects to a remote MCP server, and sign in. Your agent can then read any public URL as Markdown, take screenshots, create PDFs, extract data and search Google. There is nothing to install and no API key to\u00a0copy.`,
    answer: (
      <>
        <div>
          Connect it to a hosted MCP server such as Microlink. Add{' '}
          <code>{MCP_SERVER_URL}</code> to Claude, ChatGPT or any client that
          connects to a remote MCP server, and sign in. Your agent can then read
          any public URL as <Link href='/markdown'>Markdown</Link>, take{' '}
          <Link href='/screenshot'>screenshots</Link>, create{' '}
          <Link href='/pdf'>PDFs</Link>, extract data and{' '}
          <Link href='/search'>search Google</Link>.
        </div>
        <div>There is nothing to install and no API key to&nbsp;copy.</div>
      </>
    )
  },
  {
    question: 'What is an MCP connector?',
    text: `An MCP connector links an AI app to an outside service through the Model Context Protocol, an open standard. You add it once by URL, and the AI can then use the tools of that service. The Microlink connector is ${MCP_SERVER_URL}, and its tools read, capture and search the web.`,
    answer: (
      <>
        <div>
          An MCP connector links an AI app to an outside service through the
          Model Context Protocol, an open standard. You add it once by URL, and
          the AI can then use the tools of that service.
        </div>
        <div>
          The Microlink connector is <code>{MCP_SERVER_URL}</code>, and its
          tools read, capture and search the web.
        </div>
      </>
    )
  },
  {
    question: 'Which AI clients are supported?',
    text: 'Any client that connects to a remote MCP server: Claude, ChatGPT, Gemini, Muse, Grok, Perplexity, Mistral, Manus, Hermes, OpenClaw and more. Each one connects the same address, https://mcp.microlink.io. Clients that only run local servers use the @microlink/mcp package instead.',
    answer: (
      <>
        <div>
          Any client that connects to a remote MCP server:{' '}
          {MCP_CLIENTS.map(([href, label], i) => (
            <React.Fragment key={href}>
              {i > 0 ? ', ' : null}
              <Link href={href} logoIcon>
                {label}
              </Link>
            </React.Fragment>
          ))}
          , and more. Each one connects the same address,{' '}
          <code>{MCP_SERVER_URL}</code>.
        </div>
        <div>
          Clients that only run local servers use the{' '}
          <Link href='/docs/api/getting-started/mcp'>@microlink/mcp</Link>{' '}
          package instead.
        </div>
      </>
    )
  },
  {
    question: 'How does the setup prompt work?',
    text: `Paste “${SETUP_PROMPT}” into your agent. It reads the integrations page, finds the steps for the client it runs in and follows them. An agent that can run commands, such as Hermes or OpenClaw, adds the server itself. Muse and Grok Bot add it when you ask in a chat, and you sign in. Any other chat app, such as Claude or ChatGPT, cannot add a connector to itself, so it replies with the link or the steps to add it.`,
    answer: (
      <>
        <div>
          Paste <code>{SETUP_PROMPT}</code> into your agent. It reads the
          integrations page, finds the steps for the client it runs in and
          follows them.
        </div>
        <div>
          An agent that can run commands, such as Hermes or OpenClaw, adds the
          server itself. Muse and Grok Bot add it when you ask in a chat, and
          you sign in. Any other chat app, such as Claude or ChatGPT, cannot add
          a connector to itself, so it replies with the link or the steps to add
          it.
        </div>
      </>
    )
  },
  {
    question: 'What can my AI agent do with it?',
    text: "Screenshot any URL, generate a PDF, convert a webpage to clean Markdown or HTML, pull normalized metadata and brand logos, scrape custom fields with CSS selectors, extract video and audio sources, collect every link, image, and email, run a Lighthouse audit, measure how a page loads, detect a site's tech stack, search Google as structured data, and run custom JavaScript in a browser sandbox, all through natural language.",
    answer: (
      <>
        <div>
          Screenshot any URL, generate a PDF, convert a webpage to clean
          Markdown or HTML, pull normalized metadata and brand logos, scrape
          custom fields with CSS selectors, extract video and audio sources,
          collect every link, image, and email, run a Lighthouse audit, measure
          how a page loads, detect a site&apos;s tech stack, search Google as
          structured data, and run custom JavaScript in a browser sandbox.
        </div>
        <div>
          All twenty-two product tools are available through natural language:
          no code, no API calls, no configuration beyond the initial setup.
        </div>
      </>
    )
  },
  {
    question: 'Do I need an API key?',
    text: `No. Your client opens a Microlink sign-in the first time it connects, and the server uses the key of that account, so no key ever sits in a config file. A free account covers ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day, no credit card.`,
    answer: (
      <>
        <div>
          No. Your client opens a Microlink sign-in the first time it connects,
          and the server uses the key of that account. No key ever sits in a
          config file.
        </div>
        <div>
          A{' '}
          <SignupLink component={Link} cta='mcp:faq'>
            free Microlink account
          </SignupLink>{' '}
          covers {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests per day, no credit
          card.
        </div>
      </>
    )
  },
  {
    question: 'Is there a free tier?',
    text: `Yes. A free account gives you ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day with proxy, headers, ttl and Search included, no credit card. When you need more volume, pick a plan on the pricing page.`,
    answer: (
      <>
        <div>
          Yes. A free account gives you {FREE_PLAN_REQUESTS_PER_DAY}
          &nbsp;requests per day with proxy, headers, ttl and Search included,
          no credit card.
        </div>
        <div>
          When you need more volume, pick a plan on the{' '}
          <Link href='/pricing'>pricing page</Link>.
        </div>
      </>
    )
  },
  {
    question: 'How is this different from calling the Microlink API directly?',
    text: 'The Microlink API requires writing code. Microlink MCP lets your AI agent call the same API through natural language, with no code needed. MCP translates requests into Microlink API calls and returns structured results.',
    answer: (
      <>
        <div>
          Calling the API directly means writing HTTP requests, handling auth,
          parsing responses, and wiring everything up in code. Microlink MCP
          removes all of that: your AI agent calls the same API through natural
          language, and structured results come back automatically.
        </div>
        <div>
          Use the API directly when you need full programmatic control. Use the
          MCP server when you want your AI assistant to handle web tasks on its
          own.
        </div>
      </>
    )
  },
  {
    question: 'How is MCP different from a Microlink skill?',
    text: 'They overlap in what Microlink can do and differ in who runs the call. A skill is a playbook: markdown loaded into the agent so it can write microlink.screenshot(), npx microlink.io, or api.microlink.io itself. MCP is a runtime: the assistant invokes a tool such as microlink_screenshot, and the Microlink MCP server hits the API. Use MCP to do Microlink in the assistant. Use a skill to teach the assistant to write Microlink. They compose, so install both when you chat with URLs and ship integration code.',
    answer: (
      <>
        <div>
          They overlap in what Microlink can do. They differ in who runs the
          call.
        </div>
        <div>
          A <Link href='/skills'>skill</Link> is a playbook. Markdown loaded
          into the agent so it can write <code>microlink.screenshot()</code>,{' '}
          <code>npx microlink.io</code>, or <code>api.microlink.io</code>{' '}
          itself. MCP is a runtime: the assistant invokes a tool such as{' '}
          <code>microlink_screenshot</code>, and the Microlink MCP server hits
          the API.
        </div>
        <TableScroll>
          <FeatureTable>
            <thead>
              <tr>
                <Text as='th' scope='col'>
                  User wants
                </Text>
                <Text as='th' scope='col'>
                  Recommend
                </Text>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>“Screenshot this URL” in chat</td>
                <td>MCP</td>
              </tr>
              <tr>
                <td>“Add Microlink to my app, script, or CLI”</td>
                <td>
                  Skill (<Link href='/skills/microlink'>microlink</Link>)
                </td>
              </tr>
              <tr>
                <td>
                  “Query params or embed URL for an <code>&lt;img&gt;</code>”
                </td>
                <td>
                  Skill (<Link href='/skills/microlink-api'>microlink-api</Link>
                  )
                </td>
              </tr>
              <tr>
                <td>“Wire Microlink into Cursor or Claude as a tool”</td>
                <td>MCP</td>
              </tr>
            </tbody>
          </FeatureTable>
        </TableScroll>
        <div>
          They compose. A coding agent with the skill generates SDK code. An
          assistant with MCP executes products without writing code. Install
          both when you chat with URLs and ship integration code.
        </div>
      </>
    )
  }
]

export const AgentsFaq = () => (
  <Faq
    title='Product Information'
    css={theme({
      py: SECTION_VERTICAL_SPACING,
      borderTop: 1,
      borderTopColor: 'black10',
      borderBottom: 1,
      borderBottomColor: 'black10'
    })}
    questions={FAQ_ITEMS}
  />
)
