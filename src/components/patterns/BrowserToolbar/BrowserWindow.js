import styled from 'styled-components'
import { colors, shadows, theme } from 'theme'

export const API_FOOTER_CLASS = 'browser-api-footer'

export const BrowserWindow = styled('div')`
  ${theme({
    borderRadius: 5,
    bg: 'white',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    position: 'relative',
    overflow: 'hidden',
    border: 1,
    borderColor: 'black05'
  })};
  box-shadow: ${shadows[3]};

  &:hover:not(:has(.${API_FOOTER_CLASS}:hover)) .address-bar {
    background: ${colors.gray1};
    border-color: ${colors.black10};
    box-shadow: none;

    input {
      color: ${colors.gray8};
    }
  }
`
