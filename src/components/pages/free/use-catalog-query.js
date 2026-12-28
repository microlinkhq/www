import { useLocation } from '@gatsbyjs/reach-router'

import { useMounted } from 'components/hook/use-mounted'
import { navigateInPlace } from 'helpers/in-place-navigation'

import { ALL_GROUPS, groupIdOf } from './catalog'

const withoutEmpty = query =>
  Object.fromEntries(Object.entries(query).filter(([, value]) => value))

export const useCatalogQuery = () => {
  const { search } = useLocation()
  const mounted = useMounted()
  const params = new URLSearchParams(mounted ? search : '')
  const groupId = groupIdOf(params.get('group'))
  const openApi = params.get('api')

  const update = changes =>
    navigateInPlace(withoutEmpty({ ...Object.fromEntries(params), ...changes }))

  return {
    groupId,
    openApi,
    selectGroup: id =>
      update({ group: id === ALL_GROUPS ? null : id, api: null }),
    toggleApi: id => update({ api: id === openApi ? null : id })
  }
}
