import styled from 'styled-components'
import { theme } from 'theme'
import { WINDOW_FRAME } from './chrome'

export const BrowserWindow = styled('div')`
  ${theme({
    ...WINDOW_FRAME,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    position: 'relative',
    overflow: 'hidden'
  })};
`
