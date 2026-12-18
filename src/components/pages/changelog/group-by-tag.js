import React from 'react'

import { ChangelogTag, isChangelogTag } from 'components/patterns/ChangelogTag'

const splitTag = entry => {
  const [first, ...rest] = React.Children.toArray(entry.props.children)
  if (first?.type !== ChangelogTag || !isChangelogTag(first.props.children)) {
    return { tag: null, entry }
  }
  const [lead, ...tail] = rest
  const content = typeof lead === 'string' ? [lead.trimStart(), ...tail] : rest
  return {
    tag: first.props.children,
    entry: React.cloneElement(entry, { children: content })
  }
}

export const groupByTag = children =>
  React.Children.toArray(children)
    .filter(React.isValidElement)
    .map(splitTag)
    .reduce((runs, { tag, entry }) => {
      const run = runs.at(-1)
      if (run && run.tag === tag) run.entries.push(entry)
      else runs.push({ tag, entries: [entry] })
      return runs
    }, [])
