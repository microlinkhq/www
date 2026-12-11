const isPlainObject = value =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const mergeParams = (base, extra) =>
  Object.entries(extra).reduce(
    (merged, [key, value]) => ({
      ...merged,
      [key]:
        isPlainObject(value) && isPlainObject(merged[key])
          ? mergeParams(merged[key], value)
          : value
    }),
    base
  )

export const defaultToggleValues = toggles =>
  Object.fromEntries(
    toggles.map(({ name, defaultValue }) => [name, defaultValue])
  )

export const isToggleDisabled = (toggle, values) =>
  toggle.disabledWhen?.(values) ?? false

export const isToggleChecked = (toggle, values) =>
  !isToggleDisabled(toggle, values) && values[toggle.name] === true

export const toggleParams = (base, toggles, values) =>
  toggles.reduce(
    (params, toggle) =>
      isToggleDisabled(toggle, values)
        ? params
        : mergeParams(params, toggle.params(values[toggle.name])),
    base
  )

const flattenParams = (params, prefix = '') =>
  Object.entries(params).flatMap(([key, value]) =>
    isPlainObject(value)
      ? flattenParams(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, value, prefix === '']]
  )

export const paramsQuery = params =>
  flattenParams(params)
    .map(([key, value, isTopLevel]) =>
      value === true && isTopLevel ? key : `${key}=${encodeURIComponent(value)}`
    )
    .join('&')
