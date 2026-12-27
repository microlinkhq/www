import React from 'react'
import { Phone } from 'lucide-react'
import { ContactsPreview } from './ContactsPreview'

const PHONES = ['+16172531000', '+442079460958', '+34912345678']

const PhoneNumberExtractorPreview = () => (
  <ContactsPreview Icon={Phone} values={PHONES} />
)

export default PhoneNumberExtractorPreview
