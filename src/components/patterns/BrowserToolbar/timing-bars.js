import { parseServerTiming } from 'helpers/server-timing'

export const timingBars = stats =>
  parseServerTiming(stats?.['server-timing']).bars
