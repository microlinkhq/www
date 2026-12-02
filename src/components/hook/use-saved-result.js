import { useCallback, useState } from 'react'

export const useSavedResult = setAsset => {
  const [isSaved, setIsSaved] = useState(true)
  const setFromResult = useCallback(
    asset => {
      setIsSaved(false)
      setAsset(asset)
    },
    [setAsset]
  )
  return { isSaved, setFromResult }
}
