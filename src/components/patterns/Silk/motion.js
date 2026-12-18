import { DEFAULT_LIGHT, INTRO_SECONDS, WAVE_LIFE } from './constants'
import { clamp } from './math'

const LIGHT_TILT = Math.hypot(DEFAULT_LIGHT[0], DEFAULT_LIGHT[1])

export const advance = ({ state, pointer, view, waves, s, dt, reduce }) => {
  const flowing = !s.paused && !reduce && s.speed !== 0
  if (flowing) state.flow += dt * 0.1 * s.speed
  if (!s.intro || reduce) state.intro = 1
  else if (state.intro < 1) {
    state.intro = Math.min(1, state.intro + dt / INTRO_SECONDS)
  }

  const engaged = s.mouseInteraction && pointer.inside && !reduce
  if (engaged && state.touch < 0.01) {
    state.x = pointer.x
    state.y = pointer.y
  }
  const follow = 1 - Math.exp(-dt * 10)
  const prevX = state.x
  const prevY = state.y
  state.x += (pointer.x - state.x) * follow
  state.y += (pointer.y - state.y) * follow
  const velX = (state.x - prevX) / Math.max(dt, 0.001) / view.height
  const velY = (state.y - prevY) / Math.max(dt, 0.001) / view.height
  const dragBlend = 1 - Math.exp(-dt * 4)
  state.dragX += (clamp(velX * 0.03, -0.06, 0.06) - state.dragX) * dragBlend
  state.dragY += (clamp(-velY * 0.03, -0.06, 0.06) - state.dragY) * dragBlend
  state.touch +=
    ((engaged ? 1 : 0) - state.touch) *
    (1 - Math.exp(-dt * (engaged ? 3.5 : 1.4)))

  let lightGoalX = DEFAULT_LIGHT[0]
  let lightGoalY = DEFAULT_LIGHT[1]
  if (engaged) {
    const aimX = (pointer.x / view.width - 0.5) * (view.width / view.height)
    const aimY = 0.5 - pointer.y / view.height
    const reach = Math.hypot(aimX, aimY)
    if (reach > 0.04) {
      lightGoalX = (aimX / reach) * LIGHT_TILT
      lightGoalY = (aimY / reach) * LIGHT_TILT
    } else {
      lightGoalX = state.lightX
      lightGoalY = state.lightY
    }
  }
  const lightFollow = 1 - Math.exp(-dt * 3)
  state.lightX += (lightGoalX - state.lightX) * lightFollow
  state.lightY += (lightGoalY - state.lightY) * lightFollow

  for (let i = waves.length - 1; i >= 0; i--) {
    waves[i].age += dt
    if (waves[i].age > WAVE_LIFE * 2.5) waves.splice(i, 1)
  }

  const settling =
    state.intro < 1 ||
    waves.length > 0 ||
    Math.abs((engaged ? 1 : 0) - state.touch) > 0.002 ||
    Math.abs(state.dragX) + Math.abs(state.dragY) > 0.0002 ||
    Math.abs(pointer.x - state.x) + Math.abs(pointer.y - state.y) > 0.3 ||
    Math.abs(lightGoalX - state.lightX) + Math.abs(lightGoalY - state.lightY) >
      0.001

  return flowing || settling
}
