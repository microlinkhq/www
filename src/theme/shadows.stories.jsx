import React, { useState } from 'react'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { theme, shadows } from 'theme'

const LABELS = ['ring', 'hairline', 'small', 'medium', 'large']

const LEVEL_OPTIONS = shadows.map((shadow, index) => ({
  value: index,
  label: `${index} · ${LABELS[index]}`
}))

const ShadowsStory = () => {
  const [level, setLevel] = useState(3)
  return (
    <Flex
      css={theme({
        width: '100%',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        fontFamily: 'sans'
      })}
    >
      <SegmentedControl
        name='Shadow level'
        options={LEVEL_OPTIONS}
        value={level}
        onChange={setLevel}
      />

      <Flex
        css={theme({
          width: '380px',
          height: '260px',
          bg: 'white',
          borderRadius: 5,
          boxShadow: shadows[level],
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2
        })}
      >
        <Box css={theme({ fontSize: 5, fontWeight: 'bold', color: 'black' })}>
          {level}
        </Box>
        <Box css={theme({ fontSize: 1, color: 'gray7' })}>{LABELS[level]}</Box>
      </Flex>

      <Box
        css={theme({
          fontFamily: 'mono',
          fontSize: 0,
          color: 'gray6',
          maxWidth: '560px',
          px: 4,
          textAlign: 'center'
        })}
      >
        {shadows[level]}
      </Box>
    </Flex>
  )
}

export default { title: 'Theme/Shadows' }

export const Default = () => <ShadowsStory />
