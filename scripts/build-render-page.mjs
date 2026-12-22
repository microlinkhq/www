import { writeFileSync } from 'node:fs'

import { RENDER_PAGE_HTML } from '../src/helpers/html-render-page.js'

writeFileSync(new URL('../static/render.html', import.meta.url), RENDER_PAGE_HTML)
