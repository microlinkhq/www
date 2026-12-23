import fs from 'node:fs'
import path from 'node:path'

export const read = file =>
  fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const positionOf = (source, anchor, from) => {
  const at = source.indexOf(anchor, from)
  if (at === -1) throw new Error(`the source has no "${anchor}"`)
  return at
}

export const between = (source, start, end) => {
  const from = positionOf(source, start, 0)
  return source.slice(from, positionOf(source, end, from + start.length))
}
