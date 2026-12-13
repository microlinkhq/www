const ROW_TOLERANCE_PX = 4

const centerOf = el => {
  const { left, top, width, height } = el.getBoundingClientRect()
  return { el, x: left + width / 2, y: top + height / 2 }
}

const closestInNextRow = (items, current, direction) => {
  const origin = centerOf(current)
  const ahead = items
    .map(centerOf)
    .filter(({ y }) => direction * (y - origin.y) > ROW_TOLERANCE_PX)
  if (ahead.length === 0) return current
  const rowY =
    direction > 0
      ? Math.min(...ahead.map(({ y }) => y))
      : Math.max(...ahead.map(({ y }) => y))
  return ahead
    .filter(({ y }) => Math.abs(y - rowY) <= ROW_TOLERANCE_PX)
    .reduce((best, candidate) =>
      Math.abs(candidate.x - origin.x) < Math.abs(best.x - origin.x)
        ? candidate
        : best
    ).el
}

export const nextMenuItem = (items, current, key) => {
  const index = items.indexOf(current)
  if (index < 0) return null
  switch (key) {
    case 'ArrowRight':
      return items[Math.min(items.length - 1, index + 1)]
    case 'ArrowLeft':
      return items[Math.max(0, index - 1)]
    case 'ArrowDown':
      return closestInNextRow(items, current, 1)
    case 'ArrowUp':
      return closestInNextRow(items, current, -1)
    case 'Home':
      return items[0]
    case 'End':
      return items[items.length - 1]
    default:
      return null
  }
}
