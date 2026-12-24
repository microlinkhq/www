const ACTIVATION_KEYS = ['Enter', ' ']

export const onCardKey = activate => event => {
  if (event.target !== event.currentTarget) return
  if (!ACTIVATION_KEYS.includes(event.key)) return
  event.preventDefault()
  activate()
}
