import { theme } from 'theme'
import React from 'react'
import { CircleQuestionMark } from 'lucide-react'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import Tooltip from 'components/patterns/Tooltip/Tooltip'
import { ELEMENT_GROUPS } from 'helpers/link-card'

import { CardStyleControl } from './card-style'
import {
  CheckboxWrap,
  GroupLabel,
  HelpIconWrap,
  SectionHeader
} from './editor-fields'

export const LayoutTab = ({ config, set, setHoverTarget }) => {
  const hover = target => ({
    onMouseEnter: () => setHoverTarget(target),
    onMouseLeave: () => setHoverTarget(null)
  })

  return (
    <Box>
      <SectionHeader>Card style</SectionHeader>
      <Box css={theme({ mb: 2 })}>
        <CardStyleControl
          variant={config.variant}
          onChange={id => set('variant', id)}
        />
      </Box>

      <SectionHeader>Elements to include</SectionHeader>
      <Box
        css={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          columnGap: 16
        }}
      >
        {ELEMENT_GROUPS.map(group => (
          <Box key={group.id}>
            <GroupLabel as='span'>{group.label}</GroupLabel>
            {group.fields.map(({ id, label }) => (
              <CheckboxWrap key={id} {...hover(id)}>
                <input
                  type='checkbox'
                  aria-label={label}
                  checked={!!config.elements[id]}
                  onChange={e => set(`elements.${id}`, e.target.checked)}
                />
                <Text css={theme({ fontSize: 1, color: 'black80' })}>
                  {label}
                </Text>
              </CheckboxWrap>
            ))}
            {group.id === 'content'
              ? (
                <Flex css={{ alignItems: 'center' }} {...hover('meta')}>
                  <CheckboxWrap>
                    <input
                      type='checkbox'
                      aria-label='Site name on top'
                      checked={!!config.metaBefore}
                      onChange={e => set('metaBefore', e.target.checked)}
                    />
                    <Text css={theme({ fontSize: 1, color: 'black80' })}>
                      Site name on top
                    </Text>
                  </CheckboxWrap>
                  <Tooltip
                    aria-label='Help: show site name above title'
                    content={
                      <Tooltip.Content>
                        When enabled, the site name appears above the title.
                        Useful for branded previews.
                      </Tooltip.Content>
                  }
                  >
                    <HelpIconWrap>
                      <CircleQuestionMark size={13} />
                    </HelpIconWrap>
                  </Tooltip>
                </Flex>
                )
              : null}
          </Box>
        ))}
      </Box>
    </Box>
  )
}
