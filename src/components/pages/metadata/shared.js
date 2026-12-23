import { colors } from 'theme'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'

export const ACCENT = '#3e55ff'

export const METADATA_BAND = `radial-gradient(
  circle at center right,
  ${colors.blue9} 0%,
  ${colors.blue9} 48%,
  ${colors.blue8} 48%,
  ${colors.blue8} 52%,
  ${colors.blue7} 52%,
  ${colors.blue7} 65%,
  ${colors.blue6} 65%,
  ${colors.blue6} 79%,
  ${ACCENT} 79%,
  ${ACCENT} 100%
)`

export const FIRST_URL = 'https://stripe.com'

export { Subhead, Caption }
