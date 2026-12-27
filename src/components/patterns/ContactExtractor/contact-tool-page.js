import React, { useState } from 'react'
import { theme, layout } from 'theme'
import Layout from 'components/patterns/Layout'
import { Hero } from './hero'

export const ContactToolPage = ({ tool, HowItWorks, Api, Questions }) => {
  const [lastPage, setLastPage] = useState(null)

  return (
    <Layout
      css={theme({
        maxWidth: layout.large,
        width: '100%',
        minWidth: 0,
        mx: 'auto'
      })}
    >
      <Hero tool={tool} onPageResult={setLastPage} />
      <HowItWorks />
      <Api request={lastPage} />
      <Questions />
    </Layout>
  )
}
