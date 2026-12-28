import { Leva, button, useControls } from 'leva'
import React, {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useSyncExternalStore
} from 'react'
import { createPortal } from 'react-dom'

import { gradientStops } from 'theme'

import {
  backgroundById,
  backgroundChoice,
  controlsOf,
  presetProps,
  propValue,
  toProps,
  usableBackgrounds
} from './controls'

const PALETTE = gradientStops.map(([, color]) => color)
const PANEL_POSITION = { x: 0, y: 72 }
const DEFAULT_PANEL_COLOR = '#f6edfa'

const fetchContext = () =>
  require.context('../../../../.background-lab', false, /^\.\/registry\.js$/)

export const readRegistry = (load = fetchContext) => {
  try {
    const fetched = load()
    return fetched.keys().flatMap(key => fetched(key).BACKGROUNDS)
  } catch {
    return []
  }
}

const subscribeNone = () => () => {}

export const backgroundFromSearch = search =>
  new URLSearchParams(search).get('bg')

export const serverBackground = () => null

export const clientBackground = () =>
  backgroundFromSearch(window.location.search)

const BACKGROUNDS = usableBackgrounds(readRegistry())

const components = new Map()
export const componentOf = background => {
  if (!components.has(background.id)) {
    components.set(background.id, lazy(background.component))
  }
  return components.get(background.id)
}

export class Boundary extends React.Component {
  state = { error: null }

  static getDerivedStateFromError (error) {
    return { error }
  }

  render () {
    return this.state.error
      ? (
        <p>{String(this.state.error.message)}</p>
        )
      : (
          this.props.children
        )
  }
}

const Lab = ({ initial }) => {
  const options = useMemo(
    () => Object.fromEntries(BACKGROUNDS.map(({ id, label }) => [label, id])),
    []
  )
  const linked = useSyncExternalStore(
    subscribeNone,
    clientBackground,
    serverBackground
  )
  const { id, panelColor } = useControls({
    id: {
      label: 'background',
      value: backgroundChoice({
        linked,
        initialId: initial?.id,
        fallbackId: BACKGROUNDS[0].id
      }),
      options
    },
    panelColor: { label: 'panel color', value: DEFAULT_PANEL_COLOR }
  })
  const background = backgroundById(BACKGROUNDS, id)
  const preset = presetProps(initial, background.id)
  const [values] = useControls(
    background.id,
    () =>
      Object.fromEntries(
        background.props.flatMap(prop =>
          controlsOf({
            prop,
            value: propValue(preset, prop.name, prop.default),
            palette: PALETTE
          })
        )
      ),
    [background.id]
  )
  const props = toProps(values)
  const settings = JSON.stringify({ id: background.id, props }, null, 2)

  useControls(
    { 'copy settings': button(() => copy(window.__backgroundSettings)) },
    []
  )

  useEffect(() => {
    window.__backgroundSettings = settings
    const url = new URL(window.location.href)
    url.searchParams.set('bg', background.id)
    window.history.replaceState(window.history.state, '', url)
  }, [settings, background.id])

  const Component = componentOf(background)

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: -1,
        background: panelColor,
        ...background.wrapperStyle
      }}
    >
      <Boundary key={background.id}>
        <Suspense fallback={null}>
          <Component {...props} />
        </Suspense>
      </Boundary>
    </div>
  )
}

const copy = text => window.navigator.clipboard.writeText(text)

export const PageControls = () =>
  createPortal(
    <Leva
      titleBar={{ title: 'Background debugger', position: PANEL_POSITION }}
    />,
    document.body
  )

const Panel = ({ initial, children }) => {
  if (!BACKGROUNDS.length) {
    console.warn('BackgroundDebugger: run `npm run backgrounds:fetch` first.')
    return children
  }
  return (
    <>
      <PageControls />
      <Lab initial={initial} />
    </>
  )
}

export default Panel
