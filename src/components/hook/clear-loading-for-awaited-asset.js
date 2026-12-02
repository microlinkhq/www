export const clearLoadingForAwaitedAsset = (
  awaitingSrcRef,
  src,
  setIsLoading
) => {
  if (awaitingSrcRef.current !== src) return
  awaitingSrcRef.current = null
  setIsLoading(false)
}
