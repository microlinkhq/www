import { fromMarkdown } from 'mdast-util-from-markdown'
import { visit } from 'unist-util-visit'

const H1 = { type: 'heading', depth: 1 }

const SETEXT_UNDERLINE = /=+(?=[ \t]*$)/

const isSingleLine = ({ start, end }) => start.line === end.line

const toH2 = (heading, position) =>
  isSingleLine(position)
    ? `#${heading}`
    : heading.replace(SETEXT_UNDERLINE, underline =>
      '-'.repeat(underline.length)
    )

const demoteH1AfterTitle = page => {
  const [, ...content] = fromMarkdown(page).children
  let output = page
  visit(
    { type: 'root', children: content },
    H1,
    ({ position }) => {
      const { start, end } = position
      output =
        output.slice(0, start.offset) +
        toH2(output.slice(start.offset, end.offset), position) +
        output.slice(end.offset)
    },
    true
  )
  return output
}

export const prependTitle = (title, markdown) =>
  title ? demoteH1AfterTitle(`# ${title}\n\n${markdown}`) : markdown
