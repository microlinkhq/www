import { useEffect, useLayoutEffect } from 'react'

import { isSSR } from 'helpers/is-ssr'

export const useIsomorphicLayoutEffect = isSSR ? useEffect : useLayoutEffect
