export const CONTACT_TEXTS = [
  {
    name: 'an email signature',
    text: 'Jane Doe\nHead of Sales, Acme Inc.\njane.doe@example.com\n+1 617-253-1000\n',
    countries: [],
    emails: ['jane.doe@example.com'],
    phones: ['+16172531000']
  },
  {
    name: 'a local number without a country',
    text: 'Front desk: (617) 253-1000',
    countries: [],
    emails: [],
    phones: []
  },
  {
    name: 'a local number with its country',
    text: 'Front desk: (617) 253-1000',
    countries: ['US'],
    emails: [],
    phones: ['+16172531000']
  },
  {
    name: 'repeated contacts in capitals and other spellings',
    text: 'Info@Example.com, info@example.com\n+34 912 34 56 78 and +34912345678',
    countries: [],
    emails: ['info@example.com'],
    phones: ['+34912345678']
  },
  {
    name: 'numbers of two countries',
    text: 'London 020 7946 0958\nMadrid 912 34 56 78',
    countries: ['ES', 'GB'],
    emails: [],
    phones: ['+442079460958', '+34912345678']
  },
  {
    name: 'a number valid in two countries, United States first',
    text: 'Call 302-319-3421',
    countries: ['US', 'GB'],
    emails: [],
    phones: ['+13023193421']
  },
  {
    name: 'a number valid in two countries, United Kingdom first',
    text: 'Call 0302 319 3421 or 302-319-3421',
    countries: ['GB', 'US'],
    emails: [],
    phones: ['+443023193421']
  },
  {
    name: 'dates, prices, order numbers and links',
    text: 'Order 6172531000 on 2026-12-26 for $1,299.00\nhttps://example.com/6172531000/617-253-1000\nexample.com/617-253-1000',
    countries: ['US'],
    emails: [],
    phones: []
  },
  {
    name: 'addresses in angle brackets and lists',
    text: 'To: Jane <jane@example.com>; John <john@example.org>, sales@example.co.uk',
    countries: [],
    emails: ['jane@example.com', 'john@example.org', 'sales@example.co.uk'],
    phones: []
  },
  {
    name: 'addresses written to avoid robots',
    text: 'press [at] example [dot] com\nhelp at example dot org',
    countries: [],
    emails: ['press@example.com', 'help@example.org'],
    phones: []
  },
  {
    name: 'an extension and a full-width plus sign',
    text: 'Support: +1 617-253-1000 ext. 42\n＋44 20 7946 0958',
    countries: [],
    emails: [],
    phones: ['+16172531000', '+442079460958']
  },
  {
    name: 'an address with an unknown ending',
    text: 'root@server.localdomain and icon@2x.png',
    countries: [],
    emails: [],
    phones: []
  }
]
