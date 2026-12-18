export const controlsOf = ({ prop, value, palette }) => {
  const label = prop.label || prop.name
  if (prop.type === 'colorArray') {
    const colors = value?.length ? value : palette
    return colors.map((color, index) => [
      `${prop.name}__${index}`,
      { value: color, label: `${label} ${index + 1}` }
    ])
  }
  if (prop.type === 'number') {
    const { min, max, step } = prop
    return [[prop.name, { value: value ?? min ?? 0, min, max, step, label }]]
  }
  if (prop.type === 'select') {
    return [[prop.name, { value, options: prop.options, label }]]
  }
  return value === undefined ? [] : [[prop.name, { value, label }]]
}

export const toProps = values =>
  Object.entries(values).reduce((props, [key, value]) => {
    const [name, index] = key.split('__')
    if (index === undefined) {
      props[name] = value
    } else {
      props[name] = props[name] || []
      props[name][Number(index)] = value
    }
    return props
  }, {})

export const backgroundChoice = ({ linked, initialId, fallbackId }) =>
  linked || initialId || fallbackId

export const backgroundById = (list, id) =>
  list.find(item => item.id === id) || list[0]

export const presetProps = (initial, id) =>
  initial?.id === id ? initial.props : {}

export const propValue = (preset, name, fallback) => preset[name] ?? fallback

export const usableBackgrounds = list => list.filter(item => item.component)
