import { AtSign, Mail, ShieldCheck } from 'lucide-react'
import { EMAILS } from 'components/patterns/ContactExtractor/kinds'

export const TOOL_URL = `https://microlink.io${EMAILS.path}`
export const TOOL_NAME = 'Microlink Email Extractor'

export const EMAIL_TOOL = {
  id: 'email-extractor',
  eventName: 'email extractor',
  kind: EMAILS,
  title: 'Email Extractor',
  lead: 'Paste a link or any text. Get every email address in it.',
  highlights: [
    { Icon: Mail, label: 'Every address, once' },
    { Icon: AtSign, label: 'Reads name [at] example [dot] com' },
    { Icon: ShieldCheck, label: 'No login, no extension' }
  ],
  linkExample: 'example.com/contact',
  textPlaceholder: 'Paste an email thread, a document or a list…',
  examples: [
    { label: 'EFF', url: 'https://www.eff.org/about/contact' },
    { label: 'W3C', url: 'https://www.w3.org/contact/' },
    { label: 'IANA', url: 'https://www.iana.org/contact' }
  ],
  loadingLabel: 'Finding emails',
  emptyLink: 'Paste the link of a page with email addresses.',
  invalidLink: 'Enter a valid URL, like example.com/contact.',
  emptyText: 'Paste some text with email addresses.',
  explainNothing: ({ pageUrl }) =>
    pageUrl
      ? 'The page opened, but it doesn’t show an email address. Many sites keep them on their contact page, or use a form instead.'
      : 'Your text has no email address.',
  privacyNote:
    'A published address is still personal data. Privacy laws apply when you store it, and most countries have rules about emails nobody asked for.'
}
