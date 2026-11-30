import React from 'react'

const HYPHENATED_WORD = /(\S*\w-\w\S*)/

const keepHyphenatedWords = text =>
  text.split(HYPHENATED_WORD).map((part, index) =>
    HYPHENATED_WORD.test(part)
      ? (
        <span key={`${index}-${part}`} style={{ whiteSpace: 'nowrap' }}>
          {part}
        </span>
        )
      : (
          part
        )
  )

const getTitle = (acc, item, index) => {
  if (index > 0) return [...acc, ':', <br key={item} />, item]
  return [...acc, item]
}

export const PostTitle = ({ children, ...props }) => {
  return children
    .split(':')
    .reduce(getTitle, [])
    .map(title => (
      <span key={title} {...props}>
        {typeof title === 'string' ? keepHyphenatedWords(title) : title}
      </span>
    ))
}
