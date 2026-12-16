import React from 'react'

import {
  ClientHead,
  ClientPage
} from 'components/pages/integrations/client-page'

const CLIENT_ID = 'claude-code'

export const Head = () => <ClientHead id={CLIENT_ID} />

const IntegrationClientPage = () => <ClientPage id={CLIENT_ID} />

export default IntegrationClientPage
