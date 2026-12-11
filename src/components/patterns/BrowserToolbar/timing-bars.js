import { parseServerTiming } from 'helpers/server-timing'

export const timingBars = headers =>
  parseServerTiming(headers?.['server-timing']).bars
