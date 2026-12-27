import { Globe, Phone, ShieldCheck } from 'lucide-react'
import { PHONES } from 'components/patterns/ContactExtractor/kinds'

export const TOOL_URL = `https://microlink.io${PHONES.path}`
export const TOOL_NAME = 'Microlink Phone Number Extractor'

export const PHONE_TOOL = {
  id: 'phone-number-extractor',
  eventName: 'phone extractor',
  kind: PHONES,
  title: 'Phone Number Extractor',
  lead: 'Turn a web page or a block of text into a list of phone numbers, ready to dial from any country.',
  highlights: [
    { Icon: Phone, label: 'One format: +16172531000' },
    { Icon: Globe, label: 'Local numbers from any country' },
    { Icon: ShieldCheck, label: 'No login, no extension' }
  ],
  linkExample: 'example.com/offices',
  textPlaceholder: 'Paste email signatures, a directory or a list…',
  examples: [
    { label: 'CERN', url: 'https://home.cern/contact' },
    {
      label: 'ICANN',
      url: 'https://www.icann.org/resources/pages/contact-2012-02-06-en'
    },
    { label: 'ISO', url: 'https://www.iso.org/contact-iso.html' }
  ],
  loadingLabel: 'Finding phone numbers',
  emptyLink: 'Paste the link of a page with phone numbers.',
  invalidLink: 'Enter a valid URL, like example.com/offices.',
  emptyText: 'Paste some text with phone numbers.',
  explainNothing: ({ pageUrl, countries }) => {
    const place = pageUrl ? 'The page opened, but it has' : 'Your text has'
    return countries.length === 0
      ? `${place} no number that starts with +. Choose a phone country above to also find local numbers.`
      : `${place} no number that is valid in the countries you chose.`
  },
  privacyNote:
    'A person’s number is personal data, even when it is published. Privacy laws apply when you store it, and many countries keep lists of people you can’t call to sell.'
}
