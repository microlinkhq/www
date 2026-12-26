import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import ArrowLink from 'components/patterns/ArrowLink'
import { ToolSurface } from 'components/patterns/Tools/ToolSurface'
import { useClipboard } from 'components/hook/use-clipboard'
import { csvName, toCsv } from 'helpers/email-extractor'
import { hostnameOf } from 'helpers/extract-domain'
import { trackEvent } from 'helpers/gtag'
import { saveBlob } from 'helpers/save-blob'
import { countEmails, countPhones, isEmpty, summaryOf } from '../shared'
import { ContactList } from './contact-list'

const CSV_TYPE = 'text/csv;charset=utf-8'

const noPhonesText = countries =>
  countries.length === 0
    ? 'No numbers that start with +. Choose a phone country above to also find local numbers.'
    : 'No phone numbers valid in the countries you chose.'

const NoContacts = ({ countries, pageUrl }) => (
  <ToolSurface
    css={theme({ mt: 4, px: [3, 4], py: [4, 5], textAlign: 'center' })}
  >
    <Text as='h2' css={theme({ fontWeight: 'bold' })}>
      No emails or phone numbers found
    </Text>
    <Text as='p' css={theme({ pt: 2, fontSize: 1, color: 'black60' })}>
      {pageUrl
        ? 'The page opened, but it doesn’t show an email address. Many sites keep them on their contact page, or use a form instead.'
        : 'Your text has no email address.'}{' '}
      {noPhonesText(countries)}
    </Text>
  </ToolSurface>
)

const PersonalDataNote = () => (
  <Text
    as='p'
    css={theme({ pt: 3, px: [3, 3, 3, 0], fontSize: 0, color: 'black60' })}
  >
    A published contact is still personal data. Privacy laws apply when you
    store it, and most countries have rules about emails nobody asked for.
  </Text>
)

export const ContactsResult = ({ result }) => {
  const [ClipboardComponent, toClipboard] = useClipboard()
  const { emails, phones, countries, pageUrl } = result

  if (isEmpty(result)) {
    return <NoContacts countries={countries} pageUrl={pageUrl} />
  }

  const copyOne = (value, onSettled) => {
    trackEvent('email extractor copy')
    toClipboard({ copy: value, text: `Copied ${value}`, onSettled })
  }

  const copyAll = (values, text) => {
    trackEvent('email extractor copy all')
    toClipboard({ copy: values.join('\n'), text })
  }

  const downloadCsv = () => {
    trackEvent('email extractor download csv')
    saveBlob(new Blob([toCsv(result)], { type: CSV_TYPE }), csvName(pageUrl))
  }

  return (
    <Box css={theme({ mt: 4, width: '100%', minWidth: 0 })}>
      <ClipboardComponent />
      <Flex
        css={theme({
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 3,
          px: [3, 3, 3, 0]
        })}
      >
        <Text
          as='h2'
          css={theme({
            minWidth: 0,
            fontWeight: 'bold',
            fontVariantNumeric: 'tabular-nums',
            overflowWrap: 'anywhere'
          })}
        >
          {summaryOf(result)}{' '}
          {pageUrl ? `on ${hostnameOf(pageUrl)}` : 'in your text'}
        </Text>
        <Button type='button' variant='featured' onClick={downloadCsv}>
          Download CSV
        </Button>
      </Flex>
      <Box
        css={theme({
          display: 'grid',
          gridTemplateColumns: [
            'minmax(0, 1fr)',
            'minmax(0, 1fr)',
            'repeat(2, minmax(0, 1fr))',
            'repeat(2, minmax(0, 1fr))'
          ],
          alignItems: 'start',
          gap: 3,
          pt: 3,
          px: [3, 3, 3, 0]
        })}
      >
        <ContactList
          title={countEmails(emails.length)}
          copyAllLabel='Copy all emails'
          values={emails}
          emptyText='No email addresses here.'
          onCopy={copyOne}
          onCopyAll={() => copyAll(emails, 'Emails copied')}
        />
        <ContactList
          title={countPhones(phones.length)}
          copyAllLabel='Copy all phone numbers'
          values={phones}
          emptyText={noPhonesText(countries)}
          onCopy={copyOne}
          onCopyAll={() => copyAll(phones, 'Phone numbers copied')}
        />
      </Box>
      <PersonalDataNote />
      {pageUrl && (
        <Flex css={theme({ pt: 3, px: [3, 3, 3, 0], fontSize: 1 })}>
          <ArrowLink href='#api'>See the API call behind it</ArrowLink>
        </Flex>
      )}
    </Box>
  )
}
