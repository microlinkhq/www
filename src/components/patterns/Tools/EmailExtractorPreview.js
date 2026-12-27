import React from 'react'
import { Copy, Mail, Phone } from 'lucide-react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { PreviewCard } from './PreviewCard'

const ICON_SIZE = 12

const CONTACTS = [
  { Icon: Mail, value: 'hello@example.com' },
  { Icon: Mail, value: 'press@example.com' },
  { Icon: Phone, value: '+16172531000' }
]

const EmailExtractorPreview = () => (
  <PreviewCard>
    <Box aria-hidden>
      {CONTACTS.map(({ Icon, value }) => (
        <Flex
          key={value}
          css={theme({
            alignItems: 'center',
            gap: 2,
            p: 2,
            borderBottom: 1,
            borderBottomColor: 'black05',
            color: 'secondary'
          })}
        >
          <Icon size={ICON_SIZE} />
          <Text css={theme({ flex: 1, fontSize: 0, color: 'black80' })}>
            {value}
          </Text>
          <Box as='span' css={theme({ display: 'flex', color: 'black40' })}>
            <Copy size={ICON_SIZE} />
          </Box>
        </Flex>
      ))}
    </Box>
    <Box css={theme({ p: 2 })}>
      <Text css={theme({ fontSize: 0, color: 'link' })}>Download CSV</Text>
    </Box>
  </PreviewCard>
)

export default EmailExtractorPreview
