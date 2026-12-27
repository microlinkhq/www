import React from 'react'
import { ToolApi } from 'components/patterns/Tools/ToolApi'

export const ContactsApi = ({ request, example, toQuery, ...props }) => {
  const { pageUrl, countries } = request ?? example

  return (
    <ToolApi
      key={`${pageUrl} ${countries}`}
      mqlCode={{ url: pageUrl, ...toQuery(countries) }}
      {...props}
    />
  )
}
