import React from 'react'
import { Mail } from 'lucide-react'
import { ContactsPreview } from './ContactsPreview'

const EMAILS = ['hello@example.com', 'press@example.com', 'jobs@example.com']

const EmailExtractorPreview = () => (
  <ContactsPreview Icon={Mail} values={EMAILS} />
)

export default EmailExtractorPreview
