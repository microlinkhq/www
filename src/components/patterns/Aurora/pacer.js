import { clamp } from './color'

const FRAME_MS = 1000 / 31
const FIRST_STEP_SECONDS = 1 / 60

export const createPacer = () => {
  let last = 0
  return {
    step: now => {
      if (last && now - last < FRAME_MS) return null
      const seconds = last
        ? clamp((now - last) / 1000, 0.0005, 0.05)
        : FIRST_STEP_SECONDS
      last = now
      return seconds
    },
    reset: () => {
      last = 0
    }
  }
}
