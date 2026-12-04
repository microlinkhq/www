import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import {
  STATUS_ERROR,
  STATUS_OK,
  STATUS_WARNING
} from 'helpers/linkedin-post-inspector'

const STATUS_STYLE = {
  [STATUS_OK]: { label: 'OK', color: 'green7', bg: 'green0' },
  [STATUS_WARNING]: { label: 'Review', color: 'orange7', bg: 'orange0' },
  [STATUS_ERROR]: { label: 'Missing', color: 'red8', bg: 'red0' }
}

const statusOf = check =>
  check.status === STATUS_ERROR && check.value !== null
    ? { ...STATUS_STYLE[STATUS_ERROR], label: 'Fix' }
    : STATUS_STYLE[check.status]

const StatusBadge = ({ check }) => {
  const { label, color, bg } = statusOf(check)
  return (
    <Text
      as='span'
      css={theme({
        flexShrink: 0,
        px: 2,
        py: 1,
        borderRadius: 2,
        fontSize: 0,
        fontWeight: 'bold',
        color,
        bg
      })}
    >
      {label}
    </Text>
  )
}

const CheckRow = ({ check }) => (
  <Box
    as='li'
    css={theme({
      py: 3,
      borderBottom: 1,
      borderBottomColor: 'black05',
      minWidth: 0
    })}
  >
    <Flex css={theme({ alignItems: 'center', gap: 3, minWidth: 0 })}>
      <StatusBadge check={check} />
      <Text
        as='span'
        css={theme({ fontFamily: 'mono', fontSize: 1, color: 'black' })}
      >
        {check.tag}
      </Text>
    </Flex>
    {check.value && (
      <Text
        css={theme({
          pt: 2,
          fontSize: 1,
          color: 'black60',
          overflowWrap: 'anywhere',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        })}
      >
        {check.value}
      </Text>
    )}
    {check.findings.map(finding => (
      <Text
        key={finding.text}
        css={theme({ pt: 2, fontSize: 1, color: 'black80' })}
      >
        {finding.text}
      </Text>
    ))}
  </Box>
)

export const TagChecks = ({ checks }) => (
  <Box as='ul' css={theme({ listStyle: 'none', m: 0, p: 0, width: '100%' })}>
    {checks.map(check => (
      <CheckRow key={check.tag} check={check} />
    ))}
  </Box>
)
