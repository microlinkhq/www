import React from 'react'
import { colors, gradientStops, radii, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { inkOn } from 'components/pages/design-md/shared'

const [, BRAND_PRIMARY] = gradientStops.find(([offset]) => offset === '60%')

export const PREVIEW_COLORS = [
  ['primary', BRAND_PRIMARY],
  ['link', colors.link],
  ['background', colors.white],
  ['surface', colors.gray1],
  ['text', colors.gray9]
]

export const PREVIEW_RADIUS = radii[3]

const PREVIEW_FONT = 'Inter'
const FONT_SAMPLE = 'Aa'

const Label = ({ children }) => (
  <Text
    as='span'
    css={theme({ fontSize: 0, fontFamily: 'mono', color: 'black60' })}
  >
    {children}
  </Text>
)

const Group = ({ title, children, ...props }) => (
  <Flex
    css={theme({ flexDirection: 'column', gap: 2, minWidth: 0 })}
    {...props}
  >
    <Label>{title}</Label>
    {children}
  </Flex>
)

export const BrandPreview = () => (
  <Flex
    css={theme({
      mt: 3,
      gap: [3, 3, 4],
      flexDirection: ['column', 'column', 'row'],
      alignItems: ['stretch', 'stretch', 'flex-end']
    })}
  >
    <Group title='colors' style={{ flex: 2 }}>
      <Box
        css={theme({
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
          gap: 2
        })}
      >
        {PREVIEW_COLORS.map(([role, value]) => (
          <Flex
            key={role}
            css={theme({
              flexDirection: 'column',
              justifyContent: 'flex-end',
              height: '64px',
              p: 2,
              borderRadius: 2,
              border: 1,
              borderColor: 'black05'
            })}
            title={role}
            style={{ background: value, color: inkOn(value) }}
          >
            <Text
              as='span'
              css={theme({
                display: ['none', 'none', 'none', 'inline'],
                fontSize: 0,
                color: 'inherit'
              })}
            >
              {role}
            </Text>
          </Flex>
        ))}
      </Box>
    </Group>
    <Group title='typography' style={{ flex: 1 }}>
      <Flex css={theme({ alignItems: 'center', gap: 3, height: '64px' })}>
        <Text
          as='span'
          css={theme({ fontSize: 3, fontWeight: 'bold', color: 'black' })}
        >
          {FONT_SAMPLE}
        </Text>
        <Text as='span' css={theme({ fontSize: 1, color: 'black' })}>
          {PREVIEW_FONT}
        </Text>
      </Flex>
    </Group>
    <Group title='components' style={{ flex: 1 }}>
      <Flex css={theme({ alignItems: 'center', height: '64px' })}>
        <Box
          as='span'
          css={theme({
            display: 'inline-block',
            px: 3,
            py: 2,
            fontSize: 1,
            lineHeight: 0,
            color: 'white'
          })}
          style={{ background: BRAND_PRIMARY, borderRadius: PREVIEW_RADIUS }}
        >
          primary button
        </Box>
      </Flex>
    </Group>
  </Flex>
)
