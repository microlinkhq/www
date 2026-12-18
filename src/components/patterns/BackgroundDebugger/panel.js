import { Leva, button, useControls } from 'leva'
import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react'

import { gradientStops } from 'theme'

import { controlsOf, toProps } from './controls'

const PALETTE = gradientStops.map(([, color]) => color)
const PANEL_POSITION = { x: 0, y: 72 }
const DEFAULT_PANEL_COLOR = '#f6edfa'

const fetched = require.context(
  '../../../../.background-lab',
  false,
  /^\.\/registry\.js$/
)

const BACKGROUNDS = fetched
  .keys()
  .flatMap(key => fetched(key).BACKGROUNDS)
  .filter(({ component }) => component)

const components = new Map()
const componentOf = background => {
  if (!components.has(background.id)) {
    components.set(background.id, lazy(background.component))
  }
  return components.get(background.id)
}

class Boundary extends React.Component {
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
  const [linked] = useState(() =>
    new URLSearchParams(window.location.search).get('bg')
  )
  const { id, panelColor } = useControls({
    id: {
      label: 'background',
      value: linked || initial?.id || BACKGROUNDS[0].id,
      options
    },
    panelColor: { label: 'panel color', value: DEFAULT_PANEL_COLOR }
  })
  const background = BACKGROUNDS.find(item => item.id === id) || BACKGROUNDS[0]
  const preset = initial?.id === background.id ? initial.props : {}
  const [values] = useControls(
    background.id,
    () =>
      Object.fromEntries(
        background.props.flatMap(prop =>
          controlsOf({
            prop,
            value: preset[prop.name] ?? prop.default,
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

const Panel = ({ initial, children }) => {
  if (!BACKGROUNDS.length) {
    console.warn('BackgroundDebugger: run `npm run backgrounds:fetch` first.')
    return children
  }
  return (
    <>
      <Leva
        titleBar={{ title: 'Background debugger', position: PANEL_POSITION }}
      />
      <Lab initial={initial} />
    </>
  )
}

export default Panel
