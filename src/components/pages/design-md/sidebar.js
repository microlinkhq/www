import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import { contrastChecksOf } from 'helpers/design-md'

export const AGENT_PROMPT =
  'Read DESIGN.md and restyle this page to match it. Use only its color, type, radius and spacing tokens.'

const Heading = ({ children }) => (
  <Text
    as='h3'
    css={theme({ fontWeight: 'bold', color: 'black', fontSize: 1, pb: 2 })}
  >
    {children}
  </Text>
)

const Swatch = ({ color }) => (
  <Box
    as='span'
    css={theme({
      display: 'inline-block',
      width: '10px',
      height: '10px',
      borderRadius: 1,
      border: 1,
      borderColor: 'black10'
    })}
    style={{ background: color }}
  />
)

const Checks = ({ brand }) => {
  const checks = contrastChecksOf(brand)
  if (checks.length === 0) return null
  return (
    <Box css={theme({ pb: 4 })}>
      <Heading>Contrast</Heading>
      <Flex
        as='ul'
        css={theme({
          flexDirection: 'column',
          gap: 2,
          m: 0,
          p: 0,
          listStyle: 'none'
        })}
      >
        {checks.map(({ label, foreground, background, ratio, passes }) => (
          <Flex
            as='li'
            key={label}
            css={theme({
              justifyContent: 'space-between',
              gap: 2,
              fontSize: 0
            })}
          >
            <Flex css={theme({ alignItems: 'center', gap: 1, minWidth: 0 })}>
              <Swatch color={foreground} />
              <Swatch color={background} />
              <Text as='span' css={theme({ fontSize: 0, color: 'black80' })}>
                {label}
              </Text>
            </Flex>
            <Text
              as='span'
              css={theme({
                fontSize: 0,
                fontFamily: 'mono',
                color: passes ? 'green7' : 'red8',
                flexShrink: 0
              })}
            >
              {ratio.toFixed(1)}:1 {passes ? 'AA' : 'fails AA'}
            </Text>
          </Flex>
        ))}
      </Flex>
    </Box>
  )
}

export const Sidebar = ({ brand, onCopyPrompt }) => (
  <Box as='aside' css={theme({ pt: 4, minWidth: 0 })}>
    <Checks brand={brand} />
    <Box css={theme({ pb: 4 })}>
      <Heading>Use it with your agent</Heading>
      <Text as='p' css={theme({ fontSize: 0, color: 'black80', pb: 2 })}>
        Save the file as DESIGN.md in your repository root, then ask Claude
        Code, Cursor or Codex:
      </Text>
      <Box
        css={theme({
          p: 3,
          border: 1,
          borderColor: 'black10',
          borderRadius: 3,
          bg: 'white'
        })}
      >
        <Text
          as='p'
          css={theme({
            fontFamily: 'mono',
            fontSize: 0,
            color: 'black80',
            lineHeight: 2
          })}
        >
          {AGENT_PROMPT}
        </Text>
        <Text
          as='button'
          type='button'
          onClick={onCopyPrompt}
          css={theme({
            mt: 2,
            p: 0,
            border: 0,
            bg: 'transparent',
            color: 'link',
            fontSize: 0,
            cursor: 'pointer'
          })}
        >
          Copy prompt
        </Text>
      </Box>
    </Box>
    <Box>
      <Heading>Built with</Heading>
      <Flex css={theme({ flexDirection: 'column', gap: 1, fontSize: 0 })}>
        <Link href='/docs/api/parameters/brand'>Brand API</Link>
        <Link href='https://github.com/google-labs-code/design.md/blob/main/docs/spec.md'>
          DESIGN.md format
        </Link>
      </Flex>
    </Box>
  </Box>
)
