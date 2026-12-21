export const INDIA_REGION = 'IN'

const INDIA_TIME_ZONES = ['Asia/Kolkata', 'Asia/Calcutta']

export const regionFromTimeZone = timeZone =>
  INDIA_TIME_ZONES.includes(timeZone) ? INDIA_REGION : undefined
