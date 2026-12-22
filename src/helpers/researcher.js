import { UNAVATAR_TOKEN } from './unavatar'

export const researcherAvatarUrl = email =>
  `https://unavatar.io/${email}?token=${UNAVATAR_TOKEN}`
