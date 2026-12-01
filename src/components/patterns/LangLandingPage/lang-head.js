import React from 'react'

import Meta from 'components/elements/Meta/Meta'

export const LangHead = ({ config }) => (
  <Meta
    title={config.meta.title}
    description={config.meta.description}
    image={config.meta.image}
    structured={config.meta.structured}
  />
)
