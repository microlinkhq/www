import React from 'react'
import { theme } from 'theme'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'

const isModifiedClick = event =>
  event.metaKey ||
  event.ctrlKey ||
  event.shiftKey ||
  event.altKey ||
  event.button !== 0

export const ToolExamples = ({ examples, path, onPick }) => (
  <Text
    as='p'
    css={theme({
      mt: 3,
      fontSize: 1,
      color: 'black60',
      textAlign: 'center',
      px: [4, 0],
      width: '100%',
      minWidth: 0,
      overflowWrap: 'break-word'
    })}
  >
    Try an example:{' '}
    {examples.map((example, index) => (
      <React.Fragment key={example.url}>
        {index > 0 && (
          <Text as='span' css={theme({ color: 'black20', px: 2 })}>
            ·
          </Text>
        )}
        <Link
          href={`${path}?url=${encodeURIComponent(example.url)}`}
          onMouseDown={event => event.preventDefault()}
          onClick={event => {
            if (isModifiedClick(event)) return
            event.preventDefault()
            onPick(example.url)
          }}
        >
          {example.label}
        </Link>
      </React.Fragment>
    ))}
  </Text>
)
