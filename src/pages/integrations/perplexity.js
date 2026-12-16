import React from 'react'

import {
  ClientHead,
  ClientPage
} from 'components/pages/integrations/client-page'

const CLIENT_ID = 'perplexity'

export const Head = () => <ClientHead id={CLIENT_ID} />

const IntegrationClientPage = () => <ClientPage id={CLIENT_ID} />

export default IntegrationClientPage
