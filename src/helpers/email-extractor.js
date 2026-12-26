import { hostnameOf } from './extract-domain'
import microlink from './microlink'

export const MAX_COUNTRIES = 5

export const PHONE_COUNTRIES = [
  'AC AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG',
  'BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK',
  'CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER',
  'ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR',
  'GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO',
  'JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV',
  'LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX',
  'MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL',
  'PM PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK',
  'SL SM SN SO SR SS ST SV SX SY SZ TA TC TD TG TH TJ TK TL TM TN TO',
  'TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT',
  'ZA ZM ZW'
].flatMap(line => line.split(' '))

export const contactsQuery = (countries = []) => ({
  data: {
    emails: { selector: 'body', type: 'email' },
    phones: {
      selector: 'body',
      type: countries.length > 0 ? ['phone', { country: countries }] : 'phone'
    }
  },
  meta: false
})

const uniqueList = value => [...new Set([value ?? []].flat())]

export const toContacts = data => ({
  emails: uniqueList(data?.emails),
  phones: uniqueList(data?.phones)
})

export const fetchContacts = async (url, countries) => {
  const { data } = await microlink.request(url, contactsQuery(countries))
  return { ...toContacts(data), countries, pageUrl: url }
}

export const countriesOf = value => {
  const codes = String(value ?? '')
    .toUpperCase()
    .split(',')
    .map(code => code.trim())
  return [...new Set(codes)]
    .filter(code => PHONE_COUNTRIES.includes(code))
    .slice(0, MAX_COUNTRIES)
}

export const countryOptions = () => {
  const names = new Intl.DisplayNames(['en'], { type: 'region' })
  return PHONE_COUNTRIES.map(code => ({ code, name: names.of(code) })).sort(
    (a, b) => a.name.localeCompare(b.name, 'en')
  )
}

const CSV_HEADER = 'type,value'

export const toCsv = ({ emails, phones }) =>
  [
    CSV_HEADER,
    ...emails.map(email => `email,${email}`),
    ...phones.map(phone => `phone,${phone}`)
  ].join('\r\n') + '\r\n'

export const csvName = pageUrl =>
  pageUrl ? `${hostnameOf(pageUrl)}-contacts.csv` : 'contacts.csv'
