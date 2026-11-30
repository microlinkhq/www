import { createRoot } from 'react-dom/client'
import { vi } from 'vitest'

export const createHeadlessRoot = ({ window = {}, document = {} } = {}) => {
  const listeners = { addEventListener () {}, removeEventListener () {} }
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('window', { HTMLIFrameElement: class {}, ...window })
  vi.stubGlobal('document', { ...listeners, nodeType: 9, ...document })
  return createRoot({
    ...listeners,
    nodeType: 1,
    nodeName: 'DIV',
    tagName: 'DIV',
    namespaceURI: 'http://www.w3.org/1999/xhtml',
    ownerDocument: globalThis.document
  })
}
