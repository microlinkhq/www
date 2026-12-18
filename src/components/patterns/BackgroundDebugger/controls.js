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
    if (index === undefined) return { ...props, [name]: value }
    const list = [...(props[name] || [])]
    list[Number(index)] = value
    return { ...props, [name]: list }
  }, {})
