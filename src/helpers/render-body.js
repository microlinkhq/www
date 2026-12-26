import { PassThrough } from 'stream'
import { text } from 'stream/consumers'
import { renderToPipeableStream } from 'react-dom/server'
import { isRedirect } from '@gatsbyjs/reach-router'

const UNWRITTEN_BYTES = /\0+/g

export const renderBody = bodyComponent =>
  new Promise((resolve, reject) => {
    const { pipe } = renderToPipeableStream(bodyComponent, {
      onAllReady: () =>
        text(pipe(new PassThrough()))
          .then(html => html.replace(UNWRITTEN_BYTES, ''))
          .then(resolve, reject),
      onError: error => (isRedirect(error) ? resolve('') : reject(error))
    })
  })
