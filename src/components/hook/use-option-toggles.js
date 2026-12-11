import { useState } from 'react'
import { trackEvent } from 'helpers/gtag'
import { defaultToggleValues } from 'helpers/option-toggles'

export const useOptionToggles = ({ toggles, product, onChange }) => {
  const [values, setValues] = useState(() => defaultToggleValues(toggles))

  const handleToggle = (name, checked) => {
    const nextValues = { ...values, [name]: checked }
    setValues(nextValues)
    trackEvent('demo option', { product, option: name, checked })
    onChange(nextValues)
  }

  return [values, handleToggle]
}
