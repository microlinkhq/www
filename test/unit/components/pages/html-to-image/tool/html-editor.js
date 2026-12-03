import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import HtmlEditor from '../../../../../../src/components/pages/html-to-image/tool/html-editor'

vi.mock('@monaco-editor/react', () => ({
  default: props => {
    globalThis.__htmlEditor = props
    return null
  },
  loader: { config () {} }
}))

const monaco = {
  KeyMod: { CtrlCmd: 0b1000 },
  KeyCode: { Enter: 0b0011, Escape: 0b0100 }
}

const mount = props => {
  const onChange = vi.fn()
  const onSubmit = vi.fn()
  const onReady = vi.fn()
  renderToStaticMarkup(
    createElement(HtmlEditor, {
      value: '<h1>Hi</h1>',
      ariaLabel: 'HTML and CSS',
      onChange,
      onSubmit,
      onReady,
      ...props
    })
  )
  return { onChange, onSubmit, onReady, props: globalThis.__htmlEditor }
}

beforeEach(() => {
  delete globalThis.__htmlEditor
})

describe('HtmlEditor', () => {
  test('command enter generates and a cleared value stays a string', () => {
    const { onChange, onSubmit, onReady, props } = mount()
    expect(props.options.ariaLabel).toBe('HTML and CSS')
    const editor = { addAction: vi.fn() }
    props.onMount(editor, monaco)
    const action = editor.addAction.mock.calls[0][0]
    expect(action.keybindings).toEqual([
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter
    ])
    action.run()
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onReady).toHaveBeenCalledWith(editor)
    props.onChange(undefined)
    props.onChange(null)
    props.onChange('')
    expect(onChange).toHaveBeenNthCalledWith(1, '')
    expect(onChange).toHaveBeenNthCalledWith(2, '')
    expect(onChange).toHaveBeenNthCalledWith(3, '')
  })
})
