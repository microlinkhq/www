import { touchTargets } from 'theme'

export const TOUCH_LINK = {
  fontSize: 1,
  '& > a': {
    display: 'flex',
    alignItems: 'center',
    minHeight: touchTargets.minHeight
  }
}
