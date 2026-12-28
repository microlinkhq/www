import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation } from '@gatsbyjs/reach-router'

import { useMounted } from 'components/hook/use-mounted'
import { navigateInPlace } from 'helpers/in-place-navigation'
import { isSSR } from 'helpers/is-ssr'

import { ALL_GROUPS, groupIdOf } from './catalog'

const useBrowserLayoutEffect = isSSR ? useEffect : useLayoutEffect

const withoutEmpty = query =>
  Object.fromEntries(Object.entries(query).filter(([, value]) => value))

const topOf = element => element.getBoundingClientRect().top

const useKeepInPlace = openApi => {
  const anchorRef = useRef(null)

  useBrowserLayoutEffect(() => {
    const anchor = anchorRef.current
    anchorRef.current = null
    if (anchor) window.scrollBy(0, topOf(anchor.element) - anchor.top)
  }, [openApi])

  return element => {
    anchorRef.current = { element, top: topOf(element) }
  }
}

const useRevealLinkedApi = (mounted, openApi) => {
  const isRevealedRef = useRef(false)

  useEffect(() => {
    if (!mounted || isRevealedRef.current) return
    isRevealedRef.current = true
    if (!openApi) return
    const frame = window.requestAnimationFrame(() =>
      document.getElementById(`api-${openApi}`)?.parentElement.scrollIntoView()
    )
    return () => window.cancelAnimationFrame(frame)
  }, [mounted, openApi])
}

export const useCatalogQuery = () => {
  const { search } = useLocation()
  const mounted = useMounted()
  const params = new URLSearchParams(mounted ? search : '')
  const groupId = groupIdOf(params.get('group'))
  const openApi = params.get('api')
  const keepInPlace = useKeepInPlace(openApi)
  useRevealLinkedApi(mounted, openApi)

  const update = changes =>
    navigateInPlace(withoutEmpty({ ...Object.fromEntries(params), ...changes }))

  return {
    groupId,
    openApi,
    selectGroup: id =>
      update({ group: id === ALL_GROUPS ? null : id, api: null }),
    toggleApi: (id, element) => {
      keepInPlace(element)
      update({ api: id === openApi ? null : id })
    }
  }
}
