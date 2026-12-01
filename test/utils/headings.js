const HEADING = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g

const toText = html =>
  html
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, '')
    .trim()

export const headingsOf = markup =>
  [...markup.matchAll(HEADING)].map(([, level, html]) => ({
    level: Number(level),
    text: toText(html)
  }))

export const skippedHeadings = headings =>
  headings.filter(
    ({ level }, index) => level > (headings[index - 1]?.level ?? 0) + 1
  )
