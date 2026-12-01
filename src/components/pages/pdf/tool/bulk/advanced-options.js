import { colors, space, theme } from 'theme'
import React from 'react'
import { CircleQuestionMark } from 'lucide-react'

import Box from 'components/elements/Box'
import Input from 'components/elements/Input/Input'

import Tooltip from 'components/patterns/Tooltip/Tooltip'

import { OptionLabel } from 'components/pages/screenshot'

export const AdvancedOptions = ({ options, setOptions }) => (
  <Box
    id='pdf-batch-advanced-options'
    css={theme({
      pt: 1,
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      rowGap: 3,
      columnGap: '12px'
    })}
  >
    <Box css={{ gridColumn: '1 / -1' }}>
      <Box css={{ display: 'flex', alignItems: 'center' }}>
        <OptionLabel as='span' css={{ marginBottom: 0 }}>
          Page Range
        </OptionLabel>
        <Tooltip
          content={
            <Tooltip.Content>
              Export only a subset of pages. Leave empty to include all pages.
            </Tooltip.Content>
          }
        >
          <CircleQuestionMark
            size={14}
            color={colors.black40}
            style={{ marginLeft: space[1] }}
          />
        </Tooltip>
      </Box>
      <Box
        css={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          alignItems: 'center',
          paddingTop: space[2]
        }}
      >
        <Input
          label='Start page'
          id='pdf-page-from'
          type='number'
          inputMode='numeric'
          min='1'
          step='1'
          placeholder='e.g., 1'
          value={options.pageFrom}
          onChange={e =>
            setOptions(prev => ({
              ...prev,
              pageFrom: e.target.value
            }))}
          css={theme({ width: '100%', fontSize: 1 })}
        />
        <Input
          label='End page'
          id='pdf-page-to'
          type='number'
          inputMode='numeric'
          min='1'
          step='1'
          placeholder='e.g., 3'
          value={options.pageTo}
          onChange={e =>
            setOptions(prev => ({
              ...prev,
              pageTo: e.target.value
            }))}
          css={theme({ width: '100%', fontSize: 1 })}
        />
      </Box>
    </Box>

    <Box>
      <Input
        label='Margin'
        hint='px, in, cm or mm'
        id='pdf-margin'
        type='text'
        placeholder='e.g., 10px'
        value={options.margin}
        onChange={e =>
          setOptions(prev => ({ ...prev, margin: e.target.value }))}
        spellCheck={false}
        autoComplete='off'
        css={theme({ width: '100%', fontSize: 1 })}
      />
    </Box>

    <Box>
      <Input
        label='Paper width'
        hint='px, in, cm or mm'
        id='pdf-width'
        type='text'
        placeholder='e.g., 640px'
        value={options.width}
        onChange={e => setOptions(prev => ({ ...prev, width: e.target.value }))}
        spellCheck={false}
        autoComplete='off'
        css={theme({ width: '100%', fontSize: 1 })}
      />
    </Box>

    <Box>
      <Input
        label='Paper height'
        hint='px, in, cm or mm'
        id='pdf-height'
        type='text'
        placeholder='e.g., 480px'
        value={options.height}
        onChange={e =>
          setOptions(prev => ({ ...prev, height: e.target.value }))}
        spellCheck={false}
        autoComplete='off'
        css={theme({ width: '100%', fontSize: 1 })}
      />
    </Box>
  </Box>
)
